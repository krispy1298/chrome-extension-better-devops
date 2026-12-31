# Instructions for AI assistants

## Checks

- `npm test` runs the unit tests (`tests/`).
- `npm run build` builds Chrome into `dist/`; `npm run build:firefox` builds Firefox into `dist-firefox/`.
- `npx playwright test` runs the end-to-end tests in `e2e/` against `dist/`, so build first.

## Keep the README in sync

- **Adding, removing or renaming a theme** (`src/themes/palettes.js`, `src/themes/index.js`): run `node scripts/theme-gallery.mjs`. It rewrites `docs/themes.png` and the text between the `<!-- themes-count -start -->` and `<!-- themes-count -end -->` markers in `README.md`. CI does the same on `main`, so don't hand-edit either, and commit both files together. `DevOps 2077` is hand-written, not a palette, and is added to the count by the script.
- **Adding, removing or changing a user-facing feature or option** (`src/options.html`, `src/inject/`): update the "What it does" bullet list in `README.md` by hand, and add a line to the current version in `CHANGELOG.md`. Nothing generates the list.
- **Do not edit** the content between the `<!-- readme: contributors -start -->` and `<!-- readme: contributors -end -->` markers. The contributors workflow owns it.

## Conventions

- Permissions stay minimal: the manifest only requests `storage`. Custom CSS and themes are applied by the content script with `<style>` elements, not `chrome.scripting`.
- Use the global `browser` namespace for extension APIs (the minimum Chrome version is 148); don't add `webextension-polyfill`.
- Node 24 is required (`engines` in `package.json`).
