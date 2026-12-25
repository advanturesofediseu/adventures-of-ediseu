# Windows game releases

## Export a PC installer and publish the release

Run the following command from a clean clone on the same commit as the public GitHub main branch. It requires Node 22+, Python 3.11+, Git, GitHub CLI signed in as a maintainer, NSIS 3.11 on PATH, and the pinned Electron Windows x64 ZIP.

```sh
python tools/restore-models.py
python tools/export-pc.py path/to/electron-v45.8.2-win32-x64.zip
```

The export checks public visibility, the signed live feed and the remote commit, runs tests, builds the installer, and publishes it with the checksum and signed game manifest as a public GitHub release tagged `pc-vMAJOR.MINOR.PATCH`. It verifies the returned asset sizes. Use a new desktop/package.json version for every export. A direct standalone makensis invocation is for local testing only. An interrupted upload leaves the build in pc-exports for inspection. Check GitHub for a draft before retrying.

Launching with `--offline` goes directly to the local game without update requests. A normal launcher start requests the latest GitHub release. Repository members can opt in with a personal read-only `EDISEU_GITHUB_READ_TOKEN` environment variable on their own machine. Never package or distribute a token. Public releases require no token. It also checks the signed site feed in parallel and chooses the newer verified version. A failure on one source does not block the other. All players download changed game files from the existing site. Installations require explicit approval for each new offer. Skip & play keeps the installed version. Only signed game content can update through this channel. Launcher or runtime changes require a desktop patch or new setup.

## Publish the next game update

1. Edit and test the game in `dist/`. Keep the existing save keys, save format and origin compatible. Update the release notes in a new file such as `desktop/v60.txt`.
2. From the source root, run `node tools/sign-release.cjs 60 desktop/v60.txt /private/Ediseu-Release-Signing-Key.pem` with the new integer version and the matching private key held outside the checkout. Never share this key or include it in source, builds or hosted files. The script verifies against the public key bundled with the launcher.
3. Run `node tests/update59.cjs` and `node tests/pc-saves.cjs`. For a new full installer, copy the signed dist/pc/latest.json into desktop/launcher/baseline.json and match the desktop major version to the game version. Preserve the v59 baseline when packaging the v59.1 launcher patch for existing installations. The generator writes the signed file list and HTML mirrors under `dist/pc/`. Re-sign every content release before deployment because repair uses the live game files.
4. Deploy the full dist directory to the existing site at https://adventures-of-ediseu.adeptmoat32.chatgpt.site and check that /pc/latest.json matches the signed file. Verify an upgrade, offline play, Continue and restore on a Windows test installation before announcing a release. Publish corrections under a higher number, even to revert game changes.

## Launcher patch for installed v58 and v59 games

Build the v59.1 bridge patch from its own revision. From desktop/installer, stage the entire desktop/launcher directory under payload/resources/app/launcher and desktop/package.json under payload/resources/app. Compile patch.nsi with NSIS 3.11. This patch reuses the existing 228 game files. Do not replace its baseline with a newer game manifest.

## Windows icon

Use the supplied `desktop/000gameicon.webp` unchanged for future builds. Both installer scripts use `desktop/crest.ico` through branding.nsh. Keep the parent directory structure when building. Setup installs this icon even if the original payload contains the old crest. Desktop patches update existing shortcuts. Content updates leave installed shortcuts alone.

To regenerate the ICO from the repository root, run

```sh
magick desktop/000gameicon.webp -define icon:auto-resize=256,128,96,64,48,40,32,24,20,16 -depth 8 desktop/crest.ico
```
