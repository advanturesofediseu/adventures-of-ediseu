"""Usage: python package-windows.py electron-v45.8.2-win32-x64.zip output.zip"""
import hashlib
import json
from pathlib import Path
import shutil
import sys
from zipfile import ZipFile, ZIP_DEFLATED

runtime, output = map(Path, sys.argv[1:])
expected = '995589212d0daceb6e37e828dcc565765c343aba9bf2b7acbc4f912c8b1be3b3'
if hashlib.sha256(runtime.read_bytes()).hexdigest() != expected:
    raise ValueError('Expected upstream Electron 45.8.2 Windows x64 runtime')
desktop = Path(__file__).resolve().parent
dist = desktop.parent / 'dist'
prefix = 'Adventures of Ediseu/'
app = prefix + 'resources/app/'
exe = prefix + 'Adventures of Ediseu.exe'
game = {app + 'game/' + p.relative_to(dist).as_posix(): p
        for p in dist.rglob('*') if p.is_file() and not p.is_symlink() and p.relative_to(dist).parts[0] != 'pc'}
files = {app + p: desktop / p for p in ('package.json', 'desktop.cjs', 'preload.cjs', 'saves.cjs')}
files[prefix + 'Readme.txt'] = desktop / 'Readme.txt'
files[app+'crest.ico'] = desktop/'crest.ico'
for p in (desktop/'launcher').iterdir():
    if p.is_file():
        files[app+'launcher/'+p.name] = p
files.update(game)
with ZipFile(runtime) as src, ZipFile(output, 'x', ZIP_DEFLATED, compresslevel=2) as out:
    for entry in src.infolist():
        if entry.is_dir() or entry.filename == 'resources/default_app.asar':
            continue
        name = exe if entry.filename == 'electron.exe' else prefix + entry.filename
        with src.open(entry) as data, out.open(name, 'w') as dest:
            shutil.copyfileobj(data, dest, 1024 * 1024)
    for name, path in files.items():
        out.write(path, name)
with ZipFile(output) as z:
    assert z.testzip() is None
    assert prefix + 'resources/default_app.asar' not in z.namelist()
    with z.open(exe) as f:
        assert f.read(2) == b'MZ'
    assert app + json.loads(z.read(app + 'package.json'))['main'] in z.namelist()
    assert app + 'game/index.html' in game
    for name, path in files.items():
        assert z.read(name) == path.read_bytes(), name
    print('Verified', len(game), 'game files and', len(z.namelist()), 'total entries')
