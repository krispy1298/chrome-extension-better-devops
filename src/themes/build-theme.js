const parse = (hex) => {
  const value = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16));
};

const mix = (a, b, t) => a.map((channel, i) => Math.round(channel + (b[i] - channel) * t));
const tri = (color) => color.join(", ");
const linear = (channel) => {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};
const luminance = ([r, g, b]) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);

const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const BLACK = [0, 0, 0];
const WHITE = [255, 255, 255];

/**
 * Builds a complete Azure DevOps theme from a small palette.
 *
 * Required colours (hex): bg, deep, panel, raised, line, text, accent, accent2,
 * red, green, orange, yellow. Optional: focus, info, navText, dark (default true),
 * extra (raw CSS appended after the generated rules).
 */
export function buildTheme(palette) {
  const dark = palette.dark !== false;
  const c = Object.fromEntries(
    ["bg", "deep", "panel", "raised", "line", "text", "accent", "accent2", "red", "green", "orange", "yellow"].map(
      (key) => [key, parse(palette[key])],
    ),
  );
  c.focus = parse(palette.focus || palette.accent);
  c.info = parse(palette.info || palette.accent);
  c.navText = parse(palette.navText || palette.text);
  // Pick whichever of white or black has the higher WCAG contrast with the accent
  c.onAccent = 1.05 / (luminance(c.accent) + 0.05) > (luminance(c.accent) + 0.05) / 0.05 ? WHITE : BLACK;

  const panelToText = (t) => tri(mix(c.panel, c.text, t));
  const panelToAccent = (t) => tri(mix(c.panel, c.accent, t));
  const toward = dark ? WHITE : BLACK;
  const strong = (color) => (dark ? color : mix(color, BLACK, 0.3));
  const softRgb = (color) => mix(c.panel, color, dark ? 0.2 : 0.12);
  const soft = (color) => tri(softRgb(color));
  // Moves a status colour toward white (dark) or black (light) until it reaches
  // 4.5:1 against the background it is drawn on.
  const readable = (color, background) => {
    for (let t = 0; t <= 1; t += 0.05) {
      const candidate = mix(color, toward, t);
      if (contrast(candidate, background) >= 4.5) return candidate;
    }
    return toward;
  };
  const onSoft = (color) => tri(readable(strong(color), softRgb(color)));
  const onPanel = (color) => tri(readable(strong(color), c.panel));
  const overlay = dark ? c.accent : c.text;
  const shadow = dark ? c.accent2 : BLACK;

  return `/* ${palette.name} */
:root {
  --bab-bg: ${tri(c.bg)};
  --bab-deep: ${tri(c.deep)};
  --bab-panel: ${tri(c.panel)};
  --bab-raised: ${tri(c.raised)};
  --bab-line: ${tri(c.line)};
  --bab-text: ${tri(c.text)};
  --bab-accent: ${tri(c.accent)};
  --bab-accent2: ${tri(c.accent2)};
  --bab-focus: ${tri(c.focus)};
  --bab-on-accent: ${tri(c.onAccent)};
  --bab-red: ${tri(c.red)};
  --bab-green: ${tri(c.green)};
  --bab-orange: ${tri(c.orange)};
  --bab-yellow: ${tri(c.yellow)};
}

:root,
body {
  color-scheme: ${dark ? "dark" : "light"};

  --palette-primary: var(--bab-accent) !important;
  --palette-primary-darken-6: rgba(${tri(mix(c.accent, toward, 0.15))}, 1) !important;
  --palette-primary-darken-10: rgba(${tri(mix(c.accent, toward, 0.3))}, 1) !important;
  --palette-primary-darkened-6: ${tri(mix(c.accent, toward, 0.15))} !important;
  --palette-primary-darkened-10: ${tri(mix(c.accent, toward, 0.3))} !important;
  --palette-primary-shade-30: ${tri(mix(c.accent, toward, 0.6))} !important;
  --palette-primary-shade-20: ${tri(mix(c.accent, toward, 0.4))} !important;
  --palette-primary-shade-10: ${tri(mix(c.accent, toward, 0.2))} !important;
  --palette-primary-tint-10: ${panelToAccent(0.75)} !important;
  --palette-primary-tint-20: ${panelToAccent(0.3)} !important;
  --palette-primary-tint-30: ${panelToAccent(0.2)} !important;
  --palette-primary-tint-40: ${panelToAccent(0.12)} !important;

  --palette-neutral-100: var(--bab-text) !important;
  --palette-neutral-80: ${panelToText(0.88)} !important;
  --palette-neutral-70: ${panelToText(0.76)} !important;
  --palette-neutral-60: ${panelToText(0.62)} !important;
  --palette-neutral-30: ${panelToText(0.36)} !important;
  --palette-neutral-20: ${panelToText(0.24)} !important;
  --palette-neutral-10: ${panelToText(0.14)} !important;
  --palette-neutral-8: ${panelToText(0.1)} !important;
  --palette-neutral-6: ${panelToText(0.07)} !important;
  --palette-neutral-4: ${panelToText(0.04)} !important;
  --palette-neutral-2: var(--bab-bg) !important;
  --palette-neutral-0: var(--bab-panel) !important;

  --palette-black-alpha-0: rgba(${tri(overlay)}, 0) !important;
  --palette-black-alpha-2: rgba(${tri(overlay)}, .03) !important;
  --palette-black-alpha-4: rgba(${tri(overlay)}, .06) !important;
  --palette-black-alpha-6: rgba(${tri(overlay)}, .08) !important;
  --palette-black-alpha-8: rgba(${tri(overlay)}, .11) !important;
  --palette-black-alpha-10: rgba(${tri(overlay)}, .14) !important;
  --palette-black-alpha-20: rgba(${tri(overlay)}, .24) !important;
  --palette-black-alpha-30: rgba(var(--bab-text), .34) !important;
  --palette-black-alpha-60: rgba(var(--bab-text), .66) !important;
  --palette-black-alpha-70: rgba(var(--bab-text), .76) !important;
  --palette-black-alpha-80: rgba(var(--bab-text), .86) !important;
  --palette-black-alpha-100: rgba(var(--bab-text), 1) !important;

  --palette-error: rgba(var(--bab-red), 1) !important;
  --palette-error-6: rgba(${tri(mix(c.red, toward, 0.15))}, 1) !important;
  --palette-error-10: rgba(${tri(mix(c.red, toward, 0.3))}, 1) !important;
  --palette-accent1-light: ${soft(c.red)} !important;
  --palette-accent1: var(--bab-red) !important;
  --palette-accent1-dark: ${tri(mix(c.red, toward, 0.3))} !important;
  --palette-accent2-light: ${soft(c.green)} !important;
  --palette-accent2: var(--bab-green) !important;
  --palette-accent2-dark: ${tri(mix(c.green, toward, 0.3))} !important;
  --palette-accent3-light: ${soft(c.orange)} !important;
  --palette-accent3: var(--bab-orange) !important;
  --palette-accent3-dark: ${tri(mix(c.orange, toward, 0.3))} !important;

  --background-color: rgba(var(--bab-panel), 1) !important;
  --text-primary-color: rgba(var(--bab-text), .95) !important;
  --text-secondary-color: rgba(var(--bab-text), .68) !important;
  --text-disabled-color: rgba(var(--bab-text), .42) !important;
  --border-subtle-color: rgba(var(--bab-line), .75) !important;
  --splitter-border-color: rgba(var(--bab-accent2), .55) !important;
  --communication-foreground: rgba(${tri(strong(c.accent))}, 1) !important;
  --communication-background: rgba(var(--bab-accent), 1) !important;
  --text-on-communication-background: rgba(var(--bab-on-accent), 1) !important;

  --callout-background-color: rgba(var(--bab-raised), 1) !important;
  --callout-filtered-background-color: rgba(var(--bab-raised), .92) !important;
  --callout-shadow-color: rgba(${tri(shadow)}, .28) !important;
  --callout-shadow-secondary-color: rgba(0, 0, 0, .6) !important;
  --panel-shadow-color: rgba(${tri(shadow)}, .3) !important;
  --panel-shadow-secondary-color: rgba(0, 0, 0, .6) !important;
  --focus-border-color: rgba(var(--bab-focus), 1) !important;
  --focus-pulse-max-color: rgba(var(--bab-focus), .35) !important;
  --focus-pulse-min-color: rgba(var(--bab-focus), .15) !important;

  --status-info-foreground: rgba(${onSoft(c.info)}, 1) !important;
  --status-info-background: rgba(${soft(c.info)}, 1) !important;
  --status-error-foreground: rgba(${onSoft(c.red)}, 1) !important;
  --status-error-background: rgba(${soft(c.red)}, 1) !important;
  --status-error-text: rgba(${onSoft(c.red)}, 1) !important;
  --status-error-strong: rgba(${onSoft(c.red)}, 1) !important;
  --status-success-foreground: rgba(${onSoft(c.green)}, 1) !important;
  --status-success-background: rgba(${soft(c.green)}, 1) !important;
  --status-success-text: rgba(${onSoft(c.green)}, 1) !important;
  --status-warning-icon-foreground: rgba(${tri(strong(c.yellow))}, 1) !important;
  --status-warning-foreground: rgba(${onSoft(c.orange)}, 1) !important;
  --status-warning-background: rgba(${soft(c.orange)}, 1) !important;
  --status-warning-text: rgba(${onSoft(c.orange)}, 1) !important;
  --component-status-success: rgba(var(--bab-green), 1) !important;
  --component-status-error: rgba(var(--bab-red), 1) !important;
  --component-status-warning: rgba(var(--bab-orange), 1) !important;
  --component-status-info: rgba(${tri(c.info)}, 1) !important;
  --component-status-neutral: rgba(${panelToText(0.4)}, 1) !important;
  --build-output-error-color: rgba(${onPanel(c.red)}, 1) !important;
  --component-errorBoundary-border-color: rgba(var(--bab-red), 1) !important;
  --component-errorBoundary-background-color: rgba(${soft(c.red)}, 1) !important;

  --diff-color-original: rgba(var(--bab-red), .2) !important;
  --diff-color-modified: rgba(var(--bab-green), .15) !important;
  --search-match-background: rgba(var(--bab-yellow), .3) !important;
  --search-selected-match-background: rgba(var(--bab-accent2), .45) !important;
  --icon-folder-color: rgba(${tri(strong(c.yellow))}, 1) !important;

  --component-label-default-color: rgba(${panelToText(0.12)}, 1) !important;
  --component-label-default-color-hover: rgba(${panelToText(0.18)}, 1) !important;
  --component-grid-row-hover-color: rgba(${panelToText(0.05)}, 1) !important;
  --component-grid-selected-row-color: rgba(${panelToAccent(0.2)}, 1) !important;
  --component-grid-focus-border-color: rgba(var(--bab-focus), 1) !important;
  --component-grid-link-selected-row-color: rgba(${tri(strong(c.accent))}, 1) !important;
  --component-grid-link-hover-color: rgba(${tri(strong(c.accent))}, 1) !important;
  --component-grid-action-hover-color: rgba(${panelToText(0.1)}, 1) !important;
  --component-grid-action-selected-cell-hover-color: rgba(${panelToAccent(0.3)}, 1) !important;
  --component-grid-cell-bottom-border-color: rgba(var(--bab-line), .6) !important;
  --component-grid-drag-source-color: rgba(var(--bab-panel), .4) !important;
  --component-menu-selected-item-background: rgba(${tri(mix(c.raised, c.text, 0.1))}, 1) !important;

  --nav-header-background: rgba(var(--bab-deep), 1) !important;
  --nav-header-item-hover-background: rgba(${tri(c.navText)}, .12) !important;
  --nav-header-active-item-background: rgba(${tri(c.navText)}, .2) !important;
  --nav-header-text-primary-color: rgba(${tri(c.navText)}, .95) !important;
  --nav-header-text-secondary-color: rgba(${tri(c.navText)}, .68) !important;
  --nav-header-text-disabled-color: rgba(${tri(c.navText)}, .42) !important;
  --nav-header-product-color: rgba(${tri(c.navText)}, 1) !important;
  --nav-vertical-background-color: rgba(var(--bab-deep), 1) !important;
  --nav-vertical-item-hover-background: rgba(var(--bab-accent2), .12) !important;
  --nav-vertical-active-group-background: rgba(var(--bab-accent2), .08) !important;
  --nav-vertical-active-item-background: rgba(var(--bab-accent2), .2) !important;
  --nav-vertical-text-primary-color: rgba(${tri(c.navText)}, .95) !important;
  --nav-vertical-text-secondary-color: rgba(${tri(c.navText)}, .68) !important;
}

.bolt-page,
.bolt-page-grey {
  background-color: rgb(var(--bab-bg)) !important;
}
.bolt-tabbar-grey { background-color: transparent !important; }

.mectrl_header_text,
.mectrl_glyph { color: rgb(${tri(c.navText)}) !important; }

.project-header { border-bottom: 1px solid rgb(var(--bab-accent2)) !important; }
.project-navigation { border-right: 1px solid rgba(var(--bab-line), .9) !important; }

.navigation-link.displayed,
.navigation-link.selected { box-shadow: inset 3px 0 0 rgb(var(--bab-accent2)); }

.bolt-card { border: 1px solid rgba(var(--bab-line), .9) !important; }
.bolt-button.primary.enabled:hover { filter: brightness(1.12); }

/* Monaco sets its own colours: let the panel show through and flip the
   syntax colours when Azure DevOps is on the opposite theme. */
.monaco-editor,
.monaco-editor .monaco-editor-background,
.monaco-editor .margin { background-color: transparent !important; }
.monaco-editor.${dark ? "vs" : "vs-dark"} {
  filter: invert(1) hue-rotate(180deg) saturate(1.2);
}

::selection {
  background: rgb(var(--bab-accent));
  color: rgb(var(--bab-on-accent));
}
* { scrollbar-color: rgba(var(--bab-accent), .6) rgb(var(--bab-deep)); }
${palette.extra ? `\n${palette.extra.trim()}\n` : ""}`;
}
