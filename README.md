<div align="center">

<img src="public/icon/icon-128.png" alt="Better Azure Boards icon" width="96" height="96">

# Better Azure Boards

**Azure Boards, minus the paper cuts.** ✂️

[![Chrome Web Store version](https://img.shields.io/chrome-web-store/v/ecaemhhchglhijbcodpjfcjmccfhbkhh?logo=googlechrome&logoColor=white&label=Chrome%20Web%20Store)](https://chromewebstore.google.com/detail/better-azure-boards/ecaemhhchglhijbcodpjfcjmccfhbkhh)
[![Users](https://img.shields.io/chrome-web-store/users/ecaemhhchglhijbcodpjfcjmccfhbkhh?label=users)](https://chromewebstore.google.com/detail/better-azure-boards/ecaemhhchglhijbcodpjfcjmccfhbkhh)
[![Tests](https://img.shields.io/github/actions/workflow/status/krispy1298/chrome-extension-better-devops/test.yml?branch=main&label=tests)](https://github.com/krispy1298/chrome-extension-better-devops/actions/workflows/test.yml)
[![Last commit](https://img.shields.io/github/last-commit/krispy1298/chrome-extension-better-devops)](https://github.com/krispy1298/chrome-extension-better-devops/commits)
[![Buy me a coffee](https://img.shields.io/badge/buy%20me%20a%20coffee-%E2%98%95-ffdd00)](https://buymeacoffee.com/krispy1298)

[![Add to Chrome](https://developer.chrome.com/static/docs/webstore/branding/image/UV4C4ybeBTsZt43U4xis.png)](https://chromewebstore.google.com/detail/better-azure-boards/ecaemhhchglhijbcodpjfcjmccfhbkhh)

</div>

## ✨ What it does

Every feature is a toggle in the extension options, so keep what you like and ignore the rest.

- 💾 **Auto-save** saves supported fields as you edit them, so you can stop hunting for the Save button.
- 👀 **Auto follow** follows a work item when you edit it, assign it to yourself or comment on it.
- 📋 **Click to copy** copies a work item's number when you click it.
- 🍞 **Breadcrumbs** show the parent work item above the title (`1234 Parent > 2345 Child`).
- 🏷️ **Louder states** make a work item's state stand out on cards.
- 📖 **Full-height text areas** show all of a description without the scrollbar.
- 🎯 **Better modals** darken the overlay and close when you click outside.
- 🖼️ **Figma previews** embed the frame under a text area when a Figma link is detected.
- 🎨 **Themes and custom CSS** restyle Azure DevOps your way, with no page reload.

## 🎨 Themes

<!-- themes-count -start -->Pick one of 22 built-in themes (DevOps 2077 plus the 21 palettes below), or save your own:<!-- themes-count -end -->

<p align="center">
  <img src="docs/themes.png" alt="21 of the built-in themes, including Dracula, Nord, Solarized, Tokyo Night, GitHub Dark, the Terminal Green, Cyan, Magenta and Grey themes, and Synthwave" width="720">
</p>

## 🚀 Using it

After installing, the extension is in your Chrome toolbar. Click the icon to open its options.

To customize Azure DevOps pages, enter your CSS in **Custom CSS** and click **Save**. Changes apply to open Azure DevOps tabs without a reload. The stylesheet is stored locally in the browser; clear the field and save to remove it.

To save a theme, select **New theme...** in the options, enter a name and CSS, and click **Save theme**. Select a saved theme or a built-in theme to apply it, or select **No theme** to turn it off. Theme edits are stored locally, and custom CSS is applied after the selected theme.

Some built-in themes use colour palettes inspired by open-source themes (Dracula, Nord, Solarized, Tokyo Night, GitHub Dark and Gruvbox). This extension is not affiliated with or endorsed by their authors, GitHub, Microsoft or any brand or franchise the other themes may evoke.

## 🛠️ Install from source

<details>
<summary>Chrome</summary>

1. Clone this repository:

   ```bash
   git clone https://github.com/krispy1298/chrome-extension-better-devops.git
   ```

2. Run `npm i && npm run build`
3. Open Chrome and navigate to `chrome://extensions/`
4. Enable "Developer mode" in the top right corner
5. Click "Load unpacked" and select the `/dist` folder

</details>

<details>
<summary>Firefox</summary>

Run `npm run build:firefox`, then add `dist-firefox/manifest.json` at `about:debugging#/runtime/this-firefox` using **Load Temporary Add-on**.

</details>

## 🧑‍💻 Hacking on it

<details>
<summary>Development, Firefox, Docker and tests</summary>

To contribute or modify this extension:

1. Make your changes to the source files
2. Run `npm run build`
3. Reload the extension in `chrome://extensions/`
4. Test your changes thoroughly

#### Testing in Firefox

Run `npm run dev:firefox` to launch Firefox with the extension loaded and rebuilt on every change. The start page can be set with `START_URL`, and other launch options (for example the Firefox binary) can go in a `.webextrc` file, see [Browser Startup Configuration](https://vite-plugin-web-extension.aklinker1.io/guide/configure-browser-startup.html).

#### Developing in Docker

If a managed browser blocks unknown extensions, run `npm run dev:docker`. It starts Chromium in a container with the extension loaded and rebuilds `dist` on every change. Open http://localhost:3000, log in to Azure DevOps (the login persists in the `bab-chromium-config` volume), and reload the extension at `chrome://extensions` after a rebuild. Run `npm run dev:docker:stop` to remove the container.

#### End-to-end tests

`npm run test:e2e` builds the extension and runs Playwright specs from `e2e/` in Chromium with the unpacked extension loaded. Azure DevOps pages are mocked, so no login is needed. `npm run test:e2e:docker` runs the same tests in the Playwright Docker image, which is useful when a managed browser blocks unknown extensions. Firefox is not covered because Playwright can't load Firefox extensions.

#### Theme gallery

The gallery and the theme count above are generated from the built-in palettes. A workflow refreshes `docs/themes.png` and the count when `src/themes/` changes on `main`; to preview locally, run `node scripts/theme-gallery.mjs`.

</details>

## 🙌 Contributors

Thanks to everyone who has helped make this better!

<!-- readme: contributors -start -->
<table>
	<tbody>
		<tr>
            <td align="center">
                <a href="https://github.com/krispy1298">
                    <img src="https://avatars.githubusercontent.com/u/5984567?v=4" width="100;" alt="krispy1298"/>
                    <br />
                    <sub><b>Kamil Kecki</b></sub>
                </a>
            </td>
		</tr>
	<tbody>
</table>
<!-- readme: contributors -end -->

Found a bug or have an idea? Pull requests, issues and feature requests are all welcome:

- 💡 Feature requests: this [GitHub project](https://github.com/users/krispy1298/projects/2)
- 🐛 Bugs: the [issue tracker](https://github.com/krispy1298/chrome-extension-better-devops/issues)
- ☕ Like it? [Buy me a coffee](https://buymeacoffee.com/krispy1298)

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
