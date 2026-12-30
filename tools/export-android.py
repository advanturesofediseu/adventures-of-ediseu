"""Create and verify the Android edition that uses the shared signed game feed."""
import json
import os
from pathlib import Path
import subprocess
ROOT = Path(__file__).resolve().parents[1]

def package(version, output):
    target = json.loads((ROOT / 'desktop/package.json').read_bytes())['version']
    if version != target or version != version.split('.')[0] + '.0.0':
        raise ValueError('Android requires the matching signed major release')
    env = os.environ.copy()
    for name, legacy in [('EDISEU_KEYSTORE', 'EDISEU_ANDROID_KEYSTORE'),
                         ('EDISEU_PASSFILE', 'EDISEU_ANDROID_PASSWORD_FILE')]:
        value = env.get(name) or env.get(legacy)
        if not value or not Path(value).is_file() or ROOT in Path(value).resolve().parents:
            raise ValueError(f'Set {name} to a private file outside the checkout')
        env[name] = str(Path(value).resolve())
    output = output.resolve()
    output.mkdir(exist_ok=True, parents=True)
    apk = output / f'Adventures-of-Ediseu-v{version}-Android.apk'
    for step in ('build', 'test'):
        subprocess.run(['bash', 'android/'+step+'.sh', apk], cwd=ROOT, env=env, check=True)
    return apk

if __name__ == '__main__':
    print(package(json.loads((ROOT / 'desktop/package.json').read_bytes())['version'], ROOT / 'pc-exports'))
