# Changelog

All notable changes to the Better Azure Boards Chrome Extension will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.2.0] - 2026-12-29

### Added

- Added an opt-in "auto follow" option that follows a work item when you edit or comment on it (#9)
- Added a Custom CSS option to restyle Azure DevOps pages, applied to open tabs
- Added saved themes: create, edit and delete your own, or pick from the built-in themes (DevOps 2077, Dracula, Nord, Solarized, Tokyo Night, GitHub Dark, Gruvbox and the Terminal Green, Cyan, Magenta and Grey themes)
- Added tests for auto-save change detection and auto follow

### Changed

- Requires Chrome 148 or later (uses the built-in `browser` API, so `webextension-polyfill` is no longer bundled)
- Reorganized the source into modules (`src/inject/` for content-script features, `src/themes/` for themes)

### Fixed

- Auto-save no longer saves when a field was opened but not changed, avoiding empty entries in the work item history (#8)

## [1.1.6] - 2026-12-21

### Fixed

- Fixed compiling issues

## [1.1.5] - 2026-12-21

### Fixed

- Fixed compiling issues

### Added

- New icon

## [1.1.4] - 2026-12-21

### Fixed

- Fixed compiling issues

## [1.1.3] - 2026-08-17

### Fixed

- Account for markdown comments in non-scrolling textareas

## [1.1.2] - 2026-03-05

### Added

- Autosave compatibility with removing tags

### Changed

- Better "Copy to Clipboard" hover state
- Moved to [Vite](https://vite-plugin-web-extension.aklinker1.io/) for internal development

## [1.1.1] - 2026-03-05

### Added

- Add embedded Figma frames under work item text areas when a Figma link is detected

### Changed

- Removed extension popup in corner

## [1.1.0.2] - 2026-03-04

### Fixed

- Fixed conflict with flex utilities CSS

## [1.1.0] - 2026-02-25

### Added

- Added options page with toggleable features and settings UI
- Close a modal when its overlay is clicked
- Expose the full content of text areas and remove its scrollbars
- Make the work item’s number copy to clipboard when clicked

## [1.0.6] - 2026-02-11

### Fixed

- Fixed issue with autosave and comment fields causing lost data when blurring from comment field.
- Added more checks to avoid console errors.

## [1.0.5] - 2026-01-26

### Added

- Autosave for more text-based fields
- Feedback for autosave

### Fixed

- Issue [#1](https://github.com/krispy1298/chrome-extension-better-devops/issues/1)

## [1.0.4] - 2026-01-26

### Added

- Show parent next to current item name

### Fixed

- Auto save feature didn't work on non-dialog window version

## [1.0.3] - 2026-01-21

### Added

- Better task card layout
- Autosave task details on status and field changes

## [1.0.2] - 2026-01-14

### Added

- Better spacing for "Related Work" section
- Better spacing for collapse accordions
- Better "subtle" buttons

## [1.0.1] - 2026-01-11

### Added

- Initial private release of the Better Azure Boards Chrome Extension
- CSS styling improvements for Azure Boards layout and readability
- Support for Chrome Manifest V3

### Features

- Enhances layout and readability in Azure Boards
- Easy installation and usage
- Targets https://_.visualstudio.com/_ URLs

## [1.0.0] - Initial Version

### Added

- Project initialization
- Build configuration with Gulp
- SCSS compilation and minification pipeline
- Chrome extension manifest and source structure
