'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8');
const setup = read('desktop/installer/setup.nsi');
const branding = read('desktop/installer/branding.nsh');
const install = setup.split('Section "Adventures of Ediseu"')[1].split('SectionEnd')[0];
assert.match(setup, /^RequestExecutionLevel admin$/m);
assert.match(setup, /!define Root "\$PROGRAMFILES64\\/);
assert.match(setup, /SetShellVarContext all/);
assert.match(setup, /!define ShortcutName ".+ - PC"/);
assert.ok(branding.includes('${ShortcutName}.lnk') && branding.includes('!ifndef ShortcutName'));
assert.doesNotMatch(setup, /HKCU|\$LOCALAPPDATA|\$DOCUMENTS|MUI_FINISHPAGE_RUN|^\s*(Exec|Rename|RMDir \/r)/mi);
assert.match(install, /StrCpy \$Slot "A"\s+\$\{If} \$Active == "A"\s+StrCpy \$Slot "B"/);
assert.match(install, /RemoveGame "\$\{Target}"/);
assert.match(install, /IDRETRY prepare/);
assert.match(install, /rollback:[\s\S]+StrCpy \$Slot \$Active\s+Call CreateLinks/);
let last = -1;
for (const step of ['ReadRegStr $Active', 'RemoveGame', 'File /r', 'game\\index.html', 'launcher\\entry.cjs', 'launcher\\launcher.js', 'WriteUninstaller', 'Call CreateLinks', '"ActiveSlot" "$Slot"']) {
  const index = install.indexOf(step);
  assert.ok(index > last, 'Installer step missing or out of order: '+step);
  last = index;
}
const exporter = read('tools/export-pc.py');
assert.match(exporter, /sign_windows\(payload\/.+[\s\S]+run\("makensis".+[\s\S]+sign_windows\(exe\)\n[\s\S]+checksum.write_text/);
console.info('PC installer source checks passed');
