"""Rebuild game GLBs from local parts after a fresh checkout."""
from hashlib import sha256
from pathlib import Path
import tempfile

ROOT = Path(__file__).resolve().parents[1]
MODELS = {
    "Tkashmafa-Lite.glb": "ca8773dba8f6713abe827e306e2cbc137788d2123e2dcb1705c32c5a40878273",
    "Tkashmafa.glb": "a44b8ef7dc28a2e6b40c0a11cda07daf1950c73bce885d6d89aaf37ccd0f0ae4",
    "Horseless-Knights.glb": "7795459e4ae0f0c746b43ce675d8975888180a94a84e52753e4d58d44f0a4579",
    "Amirani.glb": "4131c9145c2e8d89e26b73b40f3ca78955c4a4a1431725c887ceab1bf1f4393a",
    "Usupi.glb": "43eb686b1655e719b9f005d9dd6f135f1de6ac75ae7530f95ffd2011923451ed",
    "Badri.glb": "cd7db57c245aa5ccf7989df0e85329917b4eb5206b6b6f844e94041407fa0708",
    "Ediseu-King-V2.glb": "fba1bd63eb0f7d487ae1b51fc223411ff9b1fd9b5ba2926834d71b5ae8ca5567",
    "Saba-Archer(1).glb": "030fdb8290894ea8dd9a9a4f0a2697524b01271438f627023fc81a26661550b2"
}


def restore():
    for name, expected in MODELS.items():
        target = ROOT / "dist" / name
        if target.exists():
            if sha256(target.read_bytes()).hexdigest() != expected:
                raise SystemExit(f"Preserving modified {name}. Back it up and move it aside before restoring.")
            print(f"Verified {name}")
            continue
        with tempfile.TemporaryDirectory(dir=target.parent) as tmp:
            out = Path(tmp) / name
            digest = sha256()
            with out.open("wb") as stream:
                for part in sorted((ROOT / "model-parts" / name).glob("*.part")):
                    data = part.read_bytes()
                    digest.update(data)
                    stream.write(data)
            if digest.hexdigest() != expected:
                raise SystemExit(f"Missing or corrupt parts for {name}. Check your checkout.")
            out.rename(target)
        print(f"Restored and verified {name}")


    # Keep each chapter's dialogue in local blocks. File lengths and hashes
    # come from the same signed inventory used by both game launchers.
    import json
    manifest = json.loads(json.loads((ROOT / "dist/pc/latest.json").read_bytes())["payload"])
    for chapter in ("guardian", "river", "dialogue"):
        folder = ROOT / "audio-parts" / chapter
        data = b"".join(p.read_bytes() for p in sorted(folder.glob("*.part")))
        pos = 0
        for f in manifest["files"]:
            name = f["name"]
            if not name.startswith(f"audio/{chapter}/") or not name.endswith(".mp3"):
                continue
            if ".." in name or chr(92) in name:
                raise ValueError(name)
            target = ROOT / "dist" / name
            part = data[pos:pos + f["bytes"]]
            pos += len(part)
            if sha256(part).hexdigest() != f["sha"]:
                raise SystemExit(f"Missing or corrupt audio parts for {name}")
            if target.exists():
                if target.read_bytes() != part:
                    raise SystemExit(f"Preserving modified {name}. Back it up before restoring.")
            else:
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(part)
        if pos != len(data):
            raise SystemExit(f"Unexpected extra data for {chapter}")
        print(f"Verified {chapter} audio")


if __name__ == "__main__":
    restore()
