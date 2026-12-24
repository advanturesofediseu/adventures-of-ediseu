# Adventures of Ediseu

An open-world adventure through the forests, coast and mountains of mythical Georgia. Explore Ksani Fortress, ride with Saba, and travel north to the frozen lakes.

[Download for Windows x64](https://github.com/advanturesofediseu/adventures-of-ediseu/releases/latest) · [Play the web game](https://adventures-of-ediseu.adeptmoat32.chatgpt.site)

![Ediseu and the mountain fortress](dist/cover.webp)

## Run locally

From the repository root, restore the two large character models once per checkout, then start a local server with Python 3. The first command joins the local parts and verifies each original file with SHA-256. It needs no network or account. Run it before testing, packaging or copying the game folder.

```sh
python tools/restore-models.py
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [the game](http://127.0.0.1:8000/) in a WebGL-capable browser. On Windows you can use `py` in place of `python`. The browser build includes its runtime dependencies. Browser progress is separate from the Windows edition.

## Project layout

| Folder | Contents |
| --- | --- |
| `dist/` | Playable browser game, JavaScript, 3D models, textures, fonts and audio |
| `model-parts/` | Original King and Saba models split for transfer |
| `desktop/` | Windows launcher, local saves, custom icon and installer sources |
| `tests/` | Game and updater checks |
| `tools/` | Asset utilities and release signing |

## Check a release

Run these checks with a current Node.js installation.

```sh
node tests/release.cjs
node tests/pc-saves.cjs
node tests/update59.cjs
node tests/launcher-choice.cjs
node tests/production.cjs
node tests/pre-export.cjs
node tests/render-performance.cjs
node tests/offline.cjs
node tests/packaged-files.cjs
```

## Windows releases

This source snapshot contains the v66 PC game and launcher 66.0.0. See [the production audit](PRODUCTION-AUDIT.md) for measurements, known costs and the release checklist. Launch with `--offline` to bypass all launcher network checks. The Windows runtime and installer binaries are separate downloads. Use the PC export command in the release instructions to publish each full installer on GitHub. See [desktop release instructions](desktop/RELEASE.md) for packaging prerequisites.

Keep the private release key outside this repository. Only the public verification key belongs in source control. The launcher checks GitHub Releases and uses the signed website feed when GitHub is unavailable. Publishing this repository does not deploy the game or change the update feed.
