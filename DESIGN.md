# Design guide: Better Azure Boards

Reference for AI tools and contributors producing visuals (store gallery, icons, promo art, docs, options page). Follow it so everything looks like one product. Describes version 1.2.0.

## Product summary

A Chrome extension that improves Azure DevOps / Azure Boards. 1.2.0 features:

- Themes (DevOps 2077, Dracula, Nord, Solarized Dark/Light, Tokyo Night, GitHub Dark, Gruvbox, user-saved) and a Custom CSS field
- Parent work item shown as breadcrumbs above the child title
- Clearer, more prominent state colours on board cards
- Auto-save for supported fields, skipping the save when nothing changed
- Opt-in auto-follow when editing, assigning to yourself or commenting
- Copy work item number to clipboard, close modals by clicking outside, darker modal overlays, full-height text areas, Figma embeds

Voice: short, practical, concrete benefits. No hype, no emoji in UI art.

## Brand palette (Tokyo Night based)

| Role | Hex |
|---|---|
| Background deep | `#13131a` |
| Background | `#1a1b26` |
| Panel / card | `#24283b` |
| Line / border | `#3b4261` |
| Text | `#c0caf5` |
| Muted text | `#7f87b0` |
| Heading text | `#ffffff` |
| Accent blue | `#7aa2f7` |
| Accent violet | `#bb9af7` |
| Success / Closed | `#9ece6a` |
| Warning / Active | `#ff9e64` |
| Error | `#f7768e` |

Brand gradient: `linear-gradient(90deg, #7aa2f7, #bb9af7)`; use for one highlighted word in a headline, icon outline and key accents. Backdrop for marketing art: `linear-gradient(135deg, #0f1020, #1d1f3a 60%, #2a2150)`.

Card state stripe/pill colours: New `#8890b8`, Active `#ff9e64`, Resolved `#bb9af7`, Closed `#9ece6a`. Pill text is dark (`#10121c`).

## Icon

- Source: `store-assets/icon.svg` (128x128 viewBox). Exported PNGs live in `public/icon/icon-{16,32,48,128}.png` and are referenced by `manifest.json`.
- Concept: a rounded dark tile with a blue-to-violet gradient outline containing three kanban columns. The middle column has a gradient card and a green card.
- Keep it simple so it reads at 16px: no text, at most the three columns plus a few cards.
- Re-export after editing the SVG: render each size with headless Chrome using `--default-background-color=00000000` so corners stay transparent.

## Typography

- Marketing art: system UI stack (`-apple-system, "Segoe UI", Roboto, sans-serif`).
- Headline 46px bold, tight letter-spacing (-0.5px), one word in the gradient. Subtitle 21px in `#aab1d6`.
- Mock UI: 13 to 14px body, 12px uppercase column labels with 0.8px letter-spacing.
- Code: `ui-monospace, Menlo, monospace`, 13px.

## Shape and spacing

- Radius: windows 14px, cards 6px, buttons 6px, pills 10px, icon tile 28 of 128.
- Borders 1px `#3b4261`. Soft shadow on floating elements: `0 8px 30px rgba(0,0,0,.4)`.
- Gallery layout: 60px side padding, caption on top, mock browser window below bleeding off the bottom edge.

## Chrome Web Store assets

Source of truth: `store-assets/gallery.html`. Scenes are chosen with `?scene=`:

| Scene | Output | Content |
|---|---|---|
| `1` | `screenshot-1.png` | Hero: themed kanban board |
| `2` | `screenshot-2.png` | Built-in themes side by side |
| `3` | `screenshot-3.png` | Breadcrumbs and auto-save |
| `4` | `screenshot-4.png` | Custom CSS and saved themes |
| `5` | `screenshot-5.png` | Small time-savers (copy number, auto-follow, auto-save, click outside) |
| `promo` | `promo-tile-440x280.png` | Small promo tile |

Sizes: screenshots 1280x800, promo tile 440x280. Render everything with:

```bash
store-assets/render.sh [output-dir]
```

On each published release, `.github/workflows/publish.yml` renders these and attaches them to the GitHub Release (and as a `store-assets` artifact). The Chrome Web Store API cannot upload listing images, so upload them manually in the Developer Dashboard.

Rules:

- Gallery images are illustrations with fictional data (contoso, Sprint 24, initials). Never include real customer names, work items or people.
- Show only features that exist in the current version. Update the scenes and this file when features change.
- One idea per screenshot: short headline (max ~6 words), one-line subtitle, a single focal element.
- Do not use Microsoft or Azure logos, and do not imply Microsoft endorsement. Keep the "Not affiliated with Microsoft" stance in store text.
- Theme palettes inspired by third-party themes are credited as "inspired by"; no endorsement claims.

## Do and don't

- Do keep dark surfaces, the blue-violet gradient and generous spacing.
- Do use the status colours consistently for New / Active / Resolved / Closed.
- Don't introduce new accent colours, heavy gradients on large areas, drop shadows on text, or photos.
- Don't add text smaller than 12px in marketing images.
