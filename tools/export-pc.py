"""Build Windows and Android packages and publish them to the game's public GitHub repository."""
from pathlib import Path
import os, hashlib, json, re, shutil, subprocess, sys, tempfile, zipfile

ROOT = Path(__file__).resolve().parents[1]
REPO = "advanturesofediseu/adventures-of-ediseu"
DESKTOP = ROOT / "desktop"

def run(*args):
    subprocess.run(args, cwd=ROOT, check=True)

def output(*args):
    return subprocess.check_output(args, cwd=ROOT, text=True).strip()

def preflight(version):
    if output("git","status","--porcelain"):
        raise SystemExit("Commit and push changes before exporting.")
    head = output("git","rev-parse","HEAD")
    if output("gh","api",f"repos/{REPO}","--jq",".visibility") != "public":
        raise SystemExit("Expected the public game repository. Check its visibility before publishing.")
    if output("gh","api",f"repos/{REPO}/commits/main","--jq",".sha") != head:
        raise SystemExit("The GitHub main branch must match the local export commit.")
    return head

def sign_windows(exe):
    """Opt into Authenticode with a token-backed certificate in CurrentUser/My."""
    thumb = os.environ.get("EDISEU_SIGN_THUMBPRINT")
    tsa = os.environ.get("EDISEU_TIMESTAMP_URL")
    if thumb is None and tsa is None:
        print("Unsigned Windows build (no Authenticode identity configured)")
        return
    if not re.fullmatch(r"[a-fA-F0-9]{40}", thumb or "") or not re.fullmatch(r"https?://[^\s]+", tsa or ""):
        raise SystemExit("Set both EDISEU_SIGN_THUMBPRINT and EDISEU_TIMESTAMP_URL.")
    run("signtool.exe","sign","/sha1",thumb,"/fd","SHA256","/tr",tsa,"/td","SHA256",exe)
    run("signtool.exe","verify","/pa","/tw","/v",exe)

def package(runtime, version, folder):
    with tempfile.TemporaryDirectory() as t:
        t=Path(t)
        archive=t/"game.zip"
        run(sys.executable,DESKTOP/"package-windows.py",runtime,archive)
        with zipfile.ZipFile(archive) as z:
            z.extractall(t)
        d=t/"installer"
        shutil.copytree(DESKTOP/"installer", d, ignore=shutil.ignore_patterns("payload","*.exe"))
        shutil.copy2(DESKTOP/"crest.ico", t/"crest.ico")
        payload=d/"payload"
        (t/"Adventures of Ediseu").rename(payload)
        sign_windows(payload/"Adventures of Ediseu.exe")
        # Regenerate removals for exactly this payload, including future assets.
        entries=['!macro RemoveGame root']
        for f in sorted(payload.rglob('*'),key=lambda p:(-len(p.parts),str(p))):
            name=str(f.relative_to(payload)).replace('/',chr(92)).replace('$','$$')
            entries.append(('RMDir' if f.is_dir() else 'Delete')+' "${root}'+chr(92)+name+'"')
        (d/"remove.nsh").write_text('\n'.join(entries+['RMDir "${root}"','!macroend','']),encoding="utf8")
        script=d/"setup.nsi"
        src=script.read_text(encoding="utf8").replace("59.1.0",version).replace("Version 59.1$",f"Version {version}$")
        script.write_text(src,encoding="utf8")
        run("makensis","-V2",script)
        exe=d/f"Adventures-of-Ediseu-v{version}-Setup-x64.exe"
        sign_windows(exe)
        assert exe.stat().st_size>1000000
        folder.mkdir(exist_ok=True)
        return Path(shutil.copy2(exe,folder/exe.name))

def publish(exe,version,head,apk=None):
    checksum=exe.with_suffix(".exe.sha256")
    checksum.write_text(hashlib.sha256(exe.read_bytes()).hexdigest()+"  "+exe.name+"\n",encoding="ascii")
    feed=ROOT/"dist/pc/latest.json"
    tag="pc-v"+version
    notes=json.loads(json.loads(feed.read_text(encoding="utf8"))["payload"])["notes"]
    assets_to_publish=[exe,checksum,feed]
    title="Adventures of Ediseu • PC "+version
    if apk is not None:
        digest=apk.with_suffix(".apk.sha256")
        digest.write_text(hashlib.sha256(apk.read_bytes()).hexdigest()+"  "+apk.name+"\n",encoding="ascii")
        assets_to_publish.extend([apk,digest])
        title="Adventures of Ediseu • Windows & Android "+version
        notes+="\n\nDownload the x64 Setup EXE for Windows or the APK for Android 8+. Both include the game for offline play. Android saves stay on this device. Install new APKs over the existing app to keep your saves."
    # Existing launchers fetch changed files from the signed site feed.
    from urllib.request import urlopen
    with urlopen("https://adventures-of-ediseu.adeptmoat32.chatgpt.site/pc/latest.json", timeout=30) as response:
        if json.load(response) != json.loads(feed.read_bytes()):
            raise SystemExit("Deploy the matching signed update feed before publishing the installer.")
    if head!=preflight(version):
        raise SystemExit("Source changed during build. Export stopped before publication.")
    run("gh","release","create",tag,*assets_to_publish,"--repo",REPO,"--target",head,
        "--title",title,"--notes",notes,"--latest")
    release=json.loads(output("gh","release","view",tag,"--repo",REPO,"--json","assets,isDraft,url"))
    assets={a["name"]:a["size"] for a in release["assets"]}
    if release["isDraft"] or any(assets.get(a.name)!=a.stat().st_size for a in assets_to_publish):
        raise SystemExit("Release verification failed. Inspect the release assets.")
    print("Verified",release["url"])

def main():
    if len(sys.argv)!=2 and not (len(sys.argv)==3 and sys.argv[2]=="--windows-only"):
        raise SystemExit("Usage: python tools/export-pc.py path/to/electron-v45.8.2-win32-x64.zip [--windows-only]")
    version=json.loads((DESKTOP/"package.json").read_text())["version"]
    if not re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+',version):
        raise SystemExit("Expected a numeric PC version.")
    head=preflight(version)
    for suite in ["minimap","touch","release","pc-saves","update59","launcher-choice","pre-export","render-performance","production","offline","packaged-files","installer"]:
        run("node",f"tests/{suite}.cjs")
    apk=None
    if "--windows-only" not in sys.argv:
        import runpy
        build_android=runpy.run_path(str(ROOT/"tools/export-android.py"))["package"]
        apk=build_android(version,ROOT/"pc-exports")
    exe=package(Path(sys.argv[1]).resolve(),version,ROOT/"pc-exports")
    publish(exe,version,head,apk)

if __name__=="__main__":
    main()
