// Optional network test. Run after publishing, from a restored release checkout.
// No installed client, player directory or signing key is used.
'use strict';
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {Updates, hash, verify} = require('../desktop/launcher/update.cjs');
const expected = require('../dist/pc/latest.json');

async function test(root, base, apk) {
  const bundled = path.join(base, 'pc/latest.json');
  const prior = verify(JSON.parse(fs.readFileSync(bundled)));
  const release = verify(expected);
  assert(prior.version < release.version, 'Supply a previous release dist directory');
  for (const f of prior.files)
    assert.equal(hash(fs.readFileSync(path.join(base, f.name))), f.sha, 'Baseline ' + f.name);

  const documents = path.join(root, 'Documents');
  const saves = path.join(documents, 'Advantures of Ediseu');
  const sentinel = '{"test":"original"}';
  fs.mkdirSync(saves, {recursive:true});
  fs.writeFileSync(path.join(saves, 'SaveGame.json'), sentinel);
  async function open() {
    const u = new Updates({root, documents, base, bundled});
    await u.init();
    return u;
  }

  const signal = AbortSignal.timeout(15 * 60 * 1000);
  const u = await open();
  assert.equal(u.active.m.version, prior.version);
  const target = await u.latest(signal);
  assert.deepEqual(target.signed, expected, 'Live release differs from this checkout');
  // Android obtains the manifest directly from the game site.
  const site = new Updates({root, documents, base, bundled, github:false});
  await site.init();
  assert.deepEqual((await site.latest(signal)).signed, expected, 'Wrong game site manifest');
  const plan = await u.plan(target, signal);
  console.log('v%d -> v%d via %s, %d changed paths', prior.version, release.version,
    target.source, plan.need.length);
  await u.install(plan, signal, () => {});
  await u.start();
  await u.healthy(); // Simulate the renderer's ready signal, then reopen offline.
  const after = await open();
  assert.equal(after.active.m.version, release.version);
  assert(!after.state.trial && !after.state.trying);
  for (const f of release.files)
    assert.equal(hash(fs.readFileSync(path.join(after.active.dir, f.name))), f.sha, f.name);
  assert.equal((await after.plan(target, signal)).need.length, 0);
  assert.equal(fs.readFileSync(path.join(saves, 'SaveGame.json'), 'utf8'), sentinel);
  const backups = path.join(saves, 'Backups');
  assert(fs.readdirSync(backups).some(id =>
    fs.readFileSync(path.join(backups, id, 'SaveGame.json'), 'utf8') === sentinel));
  console.log('Verified %d files, restart, save and backup', release.files.length);
  if (apk) execFileSync('bash', [
    path.resolve(__dirname, '../android/test.sh'), path.resolve(apk), bundled, after.active.dir
  ], {stdio:'inherit'});
}

if (!process.argv[2]) throw Error('Provide the previous release dist directory and optionally the new APK');
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ediseu-live-test-'));
test(root, path.resolve(process.argv[2]), process.argv[3])
  .finally(() => fs.rmSync(root, {recursive:true, force:true}))
  .catch(e => { console.error(e); process.exitCode = 1; });
