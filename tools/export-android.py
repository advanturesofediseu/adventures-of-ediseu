"""Build a standalone offline Android release from the signed PC game files."""
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED

ROOT = Path(__file__).resolve().parents[1]
ANDROID = ROOT / "android"
APP_ID = "com.advanturesofediseu.game"
MIN_API = 26
TARGET_API = 36

def run(*args, capture=False):
    return subprocess.run([str(a) for a in args], cwd=ROOT, check=True, text=True,
                          stdout=subprocess.PIPE if capture else None).stdout

def tool(folder, name):
    for suffix in ("", ".exe", ".bat"):
        exe = folder / (name + suffix)
        if exe.is_file():
            return exe
    raise SystemExit(f"Missing Android build tool {folder / name}")

def private_path(var):
    if not os.getenv(var):
        raise SystemExit(f"Set {var} to a private file outside the repository.")
    file = Path(os.environ[var]).expanduser().resolve(strict=True)
    if ROOT in file.parents or not file.is_file():
        raise SystemExit(f"{var} must be outside the repository.")
    return file

def android_code(version):
    major, minor, patch = map(int, version.split("."))
    if not (0 < major <= 210000 and 0 <= minor < 100 and 0 <= patch < 100):
        raise ValueError("Android requires an increasing numeric version code.")
    return 10000 * major + 100 * minor + patch

def package(version, output):
    sdk = Path(os.environ.get("ANDROID_HOME") or os.environ["ANDROID_SDK_ROOT"]).resolve()
    tools = sdk / "build-tools" / "36.0.0"
    platform = sdk / "platforms/android-36/android.jar"
    aapt, align, signer = [tool(tools,n) for n in ("aapt2","zipalign","apksigner")]
    key = private_path("EDISEU_ANDROID_KEYSTORE")
    password = "file:" + str(private_path("EDISEU_ANDROID_PASSWORD_FILE"))
    code = android_code(version)
    run("node","tests/packaged-files.cjs")
    feed = json.loads(json.loads((ROOT / "dist/pc/latest.json").read_text())["payload"])
    assert feed["version"] == code // 10000, "Wrong edition of game"
    files = {f["name"]:f["sha"] for f in feed["files"]}
    output = output.resolve()
    output.mkdir(parents=True,exist_ok=True)
    apk = output / f"Adventures-of-Ediseu-v{version}-Android.apk"
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp)
        icon = work/"res/drawable-nodpi/ediseu.webp"
        icon.parent.mkdir(parents=True)
        shutil.copyfile(ROOT/"desktop/000gameicon.webp",icon)
        classes = work/"classes"
        classes.mkdir()
        boot = os.pathsep.join([str(platform),str(tools/"core-lambda-stubs.jar")])
        javac = ["javac"] if shutil.which("javac") else ["java","-m","jdk.compiler/com.sun.tools.javac.Main"]
        tests = work/"tests"
        tests.mkdir()
        run(*javac,"-d",tests,ANDROID/"LocalAsset.java",ROOT/"tests/AndroidAssets.java")
        run("java","-cp",tests,APP_ID+".AndroidAssets")
        flags = ["-encoding","UTF-8","-source","8","-target","8","-Xlint:-options"]
        run(*javac,*flags,"-bootclasspath",boot,"-d",classes,*sorted(ANDROID.glob("*.java")))
        run("java","-cp",tools/"lib/d8.jar","com.android.tools.r8.D8","--release","--lib",platform,
            "--min-api",MIN_API,"--output",work,*sorted(classes.rglob("*.class")))
        run(aapt,"compile","--dir",work/"res","-o",work/"res.zip")
        raw = work/"raw.apk"
        run(aapt,"link","-I",platform,"--manifest",ANDROID/"AndroidManifest.xml",
            "--min-sdk-version",MIN_API,"--target-sdk-version",TARGET_API,
            "--version-code",code,"--version-name",version,"-o",raw,work/"res.zip")
        with ZipFile(raw,"a") as z:
            z.write(work/"classes.dex","classes.dex",ZIP_STORED)
            for name in sorted(files):
                mode = ZIP_STORED if name.endswith((".mp3",".webp",".png",".woff2")) else ZIP_DEFLATED
                z.write(ROOT/"dist"/name,"assets/game/"+name,mode)
        aligned = work/"aligned.apk"
        run(align,"-f","4",raw,aligned)
        signed = work/"signed.apk"
        run(signer,"sign","--ks",key,"--ks-type","PKCS12","--ks-key-alias","ediseu",
            "--ks-pass",password,"--v4-signing-enabled","false","--out",signed,aligned)
        run(align,"-c","4",signed)
        verification = run(signer,"verify","--verbose","--print-certs",signed,capture=True)
        fingerprint = (ANDROID/"certificate.sha256").read_text().strip()
        if "certificate SHA-256 digest: "+fingerprint not in verification:
            raise SystemExit("Signing identity does not match previous releases.")
        print(verification.split("certificate DN:")[0].strip())
        info = run(aapt,"dump","badging",signed,capture=True)
        for field in (f"name='{APP_ID}'",f"versionCode='{code}'",f"versionName='{version}'",
                      f"launchable-activity: name='{APP_ID}.GameActivity'"):
            if field not in info:
                raise SystemExit("Unexpected app manifest, missing " + field)
        if re.search(r"^uses-permission",info,re.M):
            raise SystemExit("Unexpected permission requested by offline game.")
        with ZipFile(signed) as z:
            assert z.testzip() is None and len(set(z.namelist()))==len(z.namelist())
            assert z.read("classes.dex")[:4] == b"dex\n"
            bundled={p[12:] for p in z.namelist() if p.startswith("assets/game/")}
            assert bundled == set(files)
            for name,sha in files.items():
                assert hashlib.sha256(z.read("assets/game/"+name)).hexdigest()==sha, name
            assert not any(n.endswith((".jks",".p12",".pem",".keystore")) for n in z.namelist())
        shutil.copyfile(signed,apk)
    print("Verified",len(files),"game files and Android version code",code)
    return apk

if __name__=="__main__":
    version=json.loads((ROOT/"desktop/package.json").read_text())["version"]
    print(package(version,Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/"pc-exports"))
