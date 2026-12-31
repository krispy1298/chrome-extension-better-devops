import devOps2077Css from "./devops-2077.css?raw";
import { buildTheme } from "./build-theme.js";
import { palettes } from "./palettes.js";

export const builtInThemes = [
  { id: "builtin-devops-2077", name: "DevOps 2077", css: devOps2077Css },
  ...palettes.map((palette) => ({ id: palette.id, name: palette.name, css: buildTheme(palette) })),
];
