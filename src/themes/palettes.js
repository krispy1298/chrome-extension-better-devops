const terminalExtra = `
:where(body, body *):not(.fabric-icon, .bolt-icon, .ms-Icon, [class*="icon"], [class*="Icon"], i) {
  font-family: ui-monospace, "SF Mono", "Cascadia Code", Consolas, monospace !important;
}
body { text-shadow: 0 0 3px rgba(var(--bab-accent), .35); }
`;

export const palettes = [
  {
    id: "builtin-dracula",
    name: "Dracula",
    bg: "#21222c", deep: "#191a21", panel: "#282a36", raised: "#343746", line: "#44475a",
    text: "#f8f8f2", accent: "#bd93f9", accent2: "#ff79c6", info: "#8be9fd",
    red: "#ff5555", green: "#50fa7b", orange: "#ffb86c", yellow: "#f1fa8c",
  },
  {
    id: "builtin-nord",
    name: "Nord",
    bg: "#2e3440", deep: "#242933", panel: "#3b4252", raised: "#434c5e", line: "#4c566a",
    text: "#eceff4", accent: "#88c0d0", accent2: "#81a1c1", info: "#81a1c1",
    red: "#bf616a", green: "#a3be8c", orange: "#d08770", yellow: "#ebcb8b",
  },
  {
    id: "builtin-solarized-dark",
    name: "Solarized Dark",
    bg: "#002b36", deep: "#00212b", panel: "#073642", raised: "#0d4351", line: "#586e75",
    text: "#eee8d5", accent: "#268bd2", accent2: "#2aa198",
    red: "#dc322f", green: "#859900", orange: "#cb4b16", yellow: "#b58900",
  },
  {
    id: "builtin-solarized-light",
    name: "Solarized Light",
    dark: false,
    bg: "#eee8d5", deep: "#e4ddc8", panel: "#fdf6e3", raised: "#fdf6e3", line: "#d3cbb7",
    text: "#073642", accent: "#268bd2", accent2: "#2aa198",
    red: "#dc322f", green: "#859900", orange: "#cb4b16", yellow: "#b58900",
  },
  {
    id: "builtin-tokyo-night",
    name: "Tokyo Night",
    bg: "#16161e", deep: "#13131a", panel: "#1a1b26", raised: "#24283b", line: "#3b4261",
    text: "#c0caf5", accent: "#7aa2f7", accent2: "#bb9af7", info: "#7dcfff",
    red: "#f7768e", green: "#9ece6a", orange: "#ff9e64", yellow: "#e0af68",
  },
  {
    id: "builtin-github-dark",
    name: "GitHub Dark",
    bg: "#0d1117", deep: "#010409", panel: "#161b22", raised: "#21262d", line: "#30363d",
    text: "#e6edf3", accent: "#58a6ff", accent2: "#a371f7",
    red: "#f85149", green: "#3fb950", orange: "#db6d28", yellow: "#e3b341",
  },
  {
    id: "builtin-midnight-oled",
    name: "Midnight OLED",
    bg: "#000000", deep: "#000000", panel: "#0a0a0a", raised: "#141414", line: "#262626",
    text: "#e5e5e5", accent: "#22d3ee", accent2: "#22d3ee",
    red: "#ef4444", green: "#22c55e", orange: "#f97316", yellow: "#eab308",
  },
  {
    id: "builtin-paper",
    name: "Paper",
    dark: false,
    bg: "#f4f1ea", deep: "#ebe6da", panel: "#fffdf8", raised: "#ffffff", line: "#d8d2c2",
    text: "#2b2b2b", accent: "#b4532a", accent2: "#b4532a",
    red: "#b3261e", green: "#2e7d32", orange: "#c25e00", yellow: "#a67c00",
    extra: `
.bolt-header-title,
.suite-logo .brand { font-family: Georgia, "Times New Roman", serif !important; }
`,
  },
  {
    id: "builtin-high-contrast",
    name: "High Contrast",
    bg: "#000000", deep: "#000000", panel: "#000000", raised: "#0a0a0a", line: "#ffffff",
    text: "#ffffff", accent: "#ffd400", accent2: "#00e5ff", focus: "#00ffff",
    red: "#ff5252", green: "#00e676", orange: "#ffab40", yellow: "#ffd600",
    extra: `
.bolt-card { border-width: 2px !important; }
a { text-decoration: underline; }
:focus-visible {
  outline: 3px solid rgb(var(--bab-focus)) !important;
  outline-offset: 2px;
}
`,
  },
  {
    id: "builtin-terminal-green",
    name: "Terminal Green",
    bg: "#000000", deep: "#010a03", panel: "#020f05", raised: "#03170a", line: "#0f5a24",
    text: "#b6ffc4", accent: "#00ff41", accent2: "#00b32c",
    red: "#ff3b3b", green: "#00ff41", orange: "#ffb000", yellow: "#d7ff3a",
    extra: terminalExtra,
  },
  {
    id: "builtin-terminal-cyan",
    name: "Terminal Cyan",
    bg: "#000000", deep: "#010a0a", panel: "#020f10", raised: "#031719", line: "#0f545a",
    text: "#bdf7ff", accent: "#00e5ff", accent2: "#00a8b8",
    red: "#ff3b3b", green: "#3dff9a", orange: "#ffb000", yellow: "#f0ff3a",
    extra: terminalExtra,
  },
  {
    id: "builtin-terminal-magenta",
    name: "Terminal Magenta",
    bg: "#000000", deep: "#0a010a", panel: "#100210", raised: "#190319", line: "#5a0f5a",
    text: "#ffc4ff", accent: "#ff2bff", accent2: "#b300b3",
    red: "#ff4040", green: "#3dff7a", orange: "#ffb000", yellow: "#f5ff3a",
    extra: terminalExtra,
  },
  {
    id: "builtin-terminal-grey",
    name: "Terminal Grey",
    bg: "#0a0a0a", deep: "#050505", panel: "#121212", raised: "#1c1c1c", line: "#4a4a4a",
    text: "#d0d0d0", accent: "#e0e0e0", accent2: "#9a9a9a",
    red: "#ff4d4d", green: "#5cff7a", orange: "#ffb000", yellow: "#f0f04a",
    extra: terminalExtra,
  },
  {
    id: "builtin-synthwave",
    name: "Synthwave",
    bg: "#120a2a", deep: "#0d0620", panel: "#1a1040", raised: "#241552", line: "#4b2a8a",
    text: "#f5e9ff", accent: "#ff2e97", accent2: "#00e5ff", focus: "#fcee0a",
    red: "#ff4d6d", green: "#39ff88", orange: "#ff9a3c", yellow: "#fcee0a",
    extra: `
.bolt-page,
.bolt-page-grey {
  background-image:
    linear-gradient(180deg, rgba(var(--bab-accent), .14), transparent 45%),
    linear-gradient(0deg, rgba(var(--bab-accent2), .08), transparent 30%) !important;
}
.project-header { box-shadow: 0 0 16px rgba(var(--bab-accent), .5); }
`,
  },
  {
    id: "builtin-gruvbox",
    name: "Gruvbox",
    bg: "#1d2021", deep: "#171819", panel: "#282828", raised: "#3c3836", line: "#504945",
    text: "#ebdbb2", accent: "#fabd2f", accent2: "#fe8019", info: "#83a598",
    red: "#fb4934", green: "#b8bb26", orange: "#fe8019", yellow: "#fabd2f",
  },
  {
    id: "builtin-critter-catcher",
    name: "Critter Catcher",
    dark: false,
    bg: "#f2f2f2", deep: "#d41414", panel: "#ffffff", raised: "#ffffff", line: "#d0d0d0",
    text: "#222224", navText: "#ffffff", accent: "#3b4cca", accent2: "#ee1515", focus: "#ffcb05",
    info: "#3b4cca", red: "#cc0000", green: "#3cb371", orange: "#f08030", yellow: "#ffcb05",
    extra: `
/* Red top, dark band, yellow trim */
.project-header {
  border-bottom: 3px solid #ffcb05 !important;
  box-shadow: 0 3px 0 #222224;
}
.bolt-page,
.bolt-page-grey {
  background-image: radial-gradient(circle at 100% 100%, rgba(238, 21, 21, .08) 0 140px, transparent 141px) !important;
}
.bolt-button.primary.enabled { box-shadow: 0 2px 0 #222224; font-weight: 700; }
`,
  },
  {
    id: "builtin-steel-sovereign",
    name: "Steel Sovereign",
    bg: "#0a0d0b", deep: "#111b15", panel: "#151f19", raised: "#1d2b23", line: "#3b4a42",
    text: "#d5dcd8", accent: "#4fb57f", accent2: "#a9b4bb", focus: "#d4af37", info: "#7aa7b8",
    red: "#c0392b", green: "#4fb57f", orange: "#d98324", yellow: "#d4af37",
    extra: `
/* Steel, green and gold rivets */
.bolt-header-title,
.suite-logo .brand {
  font-family: "Cinzel", "Trajan Pro", Georgia, serif !important;
  letter-spacing: .08em;
  text-transform: uppercase;
}
.project-header {
  background-image: linear-gradient(180deg, rgba(255, 255, 255, .07), transparent);
  box-shadow: 0 2px 0 rgb(var(--bab-focus));
}
.bolt-card { border-top: 2px solid rgb(var(--bab-accent2)) !important; }
.bolt-button.primary.enabled { box-shadow: inset 0 0 0 1px rgb(var(--bab-focus)); }
`,
  },
  {
    id: "builtin-night-watch",
    name: "Night Watch",
    bg: "#0c0c0e", deep: "#000000", panel: "#17171b", raised: "#202026", line: "#33333c",
    text: "#e7e7ea", accent: "#ffd500", accent2: "#ffd500", info: "#6c8ebf",
    red: "#d62828", green: "#3fa66b", orange: "#e07b00", yellow: "#ffd500",
    extra: `
/* A spotlight in the night sky */
.bolt-page,
.bolt-page-grey {
  background-image: radial-gradient(ellipse 50% 30% at 50% 0, rgba(255, 213, 0, .12), transparent) !important;
}
.project-header { box-shadow: 0 0 14px rgba(255, 213, 0, .35); }
`,
  },
  {
    id: "builtin-dark-side",
    name: "Dark Side",
    bg: "#080506", deep: "#120708", panel: "#190a0c", raised: "#241013", line: "#5a1a1f",
    text: "#e8dcdc", accent: "#e11d2a", accent2: "#ff3b3b", info: "#e11d2a",
    red: "#ff3b3b", green: "#3fae6a", orange: "#ff8a2a", yellow: "#f2c94c",
    extra: `
.bolt-header-title,
.suite-logo .brand { letter-spacing: .1em; text-transform: uppercase; }
.bolt-card { box-shadow: 0 0 14px rgba(225, 29, 42, .25) !important; }
.project-header { box-shadow: 0 0 16px rgba(225, 29, 42, .5); }
`,
  },
  {
    id: "builtin-dreamhouse-pink",
    name: "Dreamhouse Pink",
    dark: false,
    bg: "#fff0f7", deep: "#e0218a", panel: "#ffffff", raised: "#fff7fb", line: "#f4b6d6",
    text: "#3b0a26", navText: "#ffffff", accent: "#e0218a", accent2: "#ff69b4", focus: "#00b4d8",
    info: "#00a6d6", red: "#d62839", green: "#2bb673", orange: "#ff8c42", yellow: "#ffd23f",
    extra: `
.bolt-card { border-radius: 16px !important; }
.bolt-button { border-radius: 999px !important; }
`,
  },
  {
    id: "builtin-brick-road",
    name: "Brick Road",
    dark: false,
    bg: "#cfe8ff", deep: "#e52521", panel: "#ffffff", raised: "#fffdf2", line: "#9bb8e8",
    text: "#1b1b3a", navText: "#ffffff", accent: "#0b5fd8", accent2: "#fbd000", focus: "#e52521",
    info: "#049cd8", red: "#e52521", green: "#43b047", orange: "#f58220", yellow: "#fbd000",
    extra: `
/* Gold trim and chunky, block-style buttons */
.project-header { border-bottom: 4px solid #fbd000 !important; }
.bolt-button.primary.enabled { box-shadow: 0 3px 0 rgba(0, 0, 0, .35); font-weight: 700; }
.bolt-card { border-bottom: 3px solid rgba(11, 95, 216, .35) !important; }
`,
  },
];
