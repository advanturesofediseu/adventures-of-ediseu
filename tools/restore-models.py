"""Rebuild two original GLBs from local parts after a fresh checkout."""
from hashlib import sha256
from pathlib import Path
import tempfile

ROOT = Path(__file__).resolve().parents[1]
MODELS = {
    "Colchis-King-V2(1).glb": "9d9c2dbd2e603d79f63c9ca868c93d28952a74f4bd79f5c326cc7984bd0cd4cc",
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


if __name__ == "__main__":
    restore()
