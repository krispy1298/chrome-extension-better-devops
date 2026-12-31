# Better Azure Boards Chrome Extension

A Chrome extension to enhance your Azure Boards workflow and productivity.

## Features

- Improves layout and readability
- Easy to install and use

## Add to Your Chrome

[![Add to Chrome](https://developer.chrome.com/static/docs/webstore/branding/image/UV4C4ybeBTsZt43U4xis.png)](https://chromewebstore.google.com/detail/better-azure-boards/ecaemhhchglhijbcodpjfcjmccfhbkhh)

## Developer Installation

1. Clone this repository:

   ```bash
   git clone https://github.com/krispy1298/chrome-extension-better-devops.git
   ```

2. Run `npm i && npm run build`

3. Open Chrome and navigate to `chrome://extensions/`

4. Enable "Developer mode" in the top right corner

5. Click "Load unpacked" and select the `/dist` folder

## Usage

After installation, the extension will be available in your Chrome toolbar. Click the icon to access its features.

To customize Azure DevOps pages, open the extension options, enter your CSS in **Custom CSS**, and click **Save**. Changes apply to open Azure DevOps tabs without a reload. The stylesheet is stored locally in the browser; clear the field and save to remove it.

To save a theme, select **New theme...** in the options, enter a name and CSS, and click **Save theme**. Select a saved theme or a built-in theme to apply it, or select **No theme** to turn it off. Theme edits are stored locally, and custom CSS is applied after the selected theme.

Some built-in themes use colour palettes inspired by open-source themes (Dracula, Nord, Solarized, Tokyo Night, GitHub Dark and Gruvbox). This extension is not affiliated with or endorsed by their authors, GitHub, Microsoft or any brand or franchise the other themes may evoke.

## Development

To contribute or modify this extension:

1. Make your changes to the source files
2. Run `npm run build`
3. Reload the extension in `chrome://extensions/`
4. Test your changes thoroughly

### Testing in Firefox

Run `npm run dev:firefox` to launch Firefox with the extension loaded and rebuilt on every change. The start page can be set with `START_URL`, and other launch options (for example the Firefox binary) can go in a `.webextrc` file, see [Browser Startup Configuration](https://vite-plugin-web-extension.aklinker1.io/guide/configure-browser-startup.html).

To load a build manually, run `npm run build:firefox` and add `dist-firefox/manifest.json` at `about:debugging#/runtime/this-firefox` using **Load Temporary Add-on**.

### Developing in Docker

If a managed browser blocks unknown extensions, run `npm run dev:docker`. It starts Chromium in a container with the extension loaded and rebuilds `dist` on every change. Open http://localhost:3000, log in to Azure DevOps (the login persists in the `bab-chromium-config` volume), and reload the extension at `chrome://extensions` after a rebuild. Run `npm run dev:docker:stop` to remove the container.

### End-to-end tests

`npm run test:e2e` builds the extension and runs Playwright specs from `e2e/` in Chromium with the unpacked extension loaded. Azure DevOps pages are mocked, so no login is needed. `npm run test:e2e:docker` runs the same tests in the Playwright Docker image, which is useful when a managed browser blocks unknown extensions. Firefox is not covered because Playwright can't load Firefox extensions.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the [MIT License](LICENSE).

---

For feature requests, please use this [GitHub project](https://github.com/users/krispy1298/projects/2).

For issues, please use the [GitHub issue tracker](https://github.com/krispy1298/chrome-extension-better-devops/issues).
