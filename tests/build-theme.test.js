import assert from "node:assert/strict";
import { test } from "node:test";
import { buildTheme } from "../src/themes/build-theme.js";
import { palettes } from "../src/themes/palettes.js";

test("built-in palettes produce valid, distinct themes", () => {
  const ids = new Set();
  for (const palette of palettes) {
    assert.ok(!ids.has(palette.id), `duplicate id ${palette.id}`);
    ids.add(palette.id);
    const css = buildTheme(palette);
    assert.doesNotMatch(css, /NaN|undefined/, palette.name);
    assert.match(css, /--background-color:/, palette.name);
    const braces = [...css].reduce((depth, char) => depth + (char === "{") - (char === "}"), 0);
    assert.equal(braces, 0, `${palette.name} has unbalanced braces`);
  }
});

test("light themes get light color-scheme and readable text on the accent", () => {
  const light = buildTheme({
    name: "t", dark: false, bg: "#ffffff", deep: "#eeeeee", panel: "#ffffff", raised: "#ffffff",
    line: "#cccccc", text: "#000000", accent: "#ffee00", accent2: "#ffee00",
    red: "#ff0000", green: "#00ff00", orange: "#ff8800", yellow: "#ffee00",
  });
  assert.match(light, /color-scheme: light/);
  assert.match(light, /--bab-on-accent: 0, 0, 0;/);
  assert.match(light, /\.monaco-editor\.vs-dark/);
});
