import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

test("themes can be saved, selected, disabled, and deleted", () => {
  const ids = ["save", "customCss", "status", "content", "success-toast", "toggle", "themeSelect", "themeName", "themeCss", "saveTheme", "deleteTheme", "activeTheme", "optionsForm"];
  const nodes = Object.fromEntries(ids.map((id) => [id, {
    value: "", checked: false, disabled: true, textContent: "",
    classList: { add() {} },
    addEventListener(event, callback) { this[event] = callback; },
    replaceChildren() { this.children = []; },
    appendChild(child) { this.children.push(child); },
    focus() {},
  }]));
  const store = { customCss: "custom rules" };
  let ready;
  let nextId = 0;
  let confirmed = true;
  let writeError = false;
  const chrome = {
    runtime: {},
    storage: {
      sync: {
        get(defaults, callback) { callback(defaults); },
        set(value, callback) { callback(); },
      },
      local: {
        get(defaults, callback) { callback({ ...defaults, ...store }); },
        set(value, callback) {
          if (writeError) {
            chrome.runtime.lastError = { message: "write failed" };
          } else {
            Object.assign(store, value);
          }
          callback();
          delete chrome.runtime.lastError;
        },
      },
    },
  };
  const queuedLocks = [];
  let manualLock = false;
  const navigator = {
    locks: {
      request(name, callback) {
        if (!manualLock) return callback();
        return new Promise((resolve) => queuedLocks.push(() => resolve(callback())));
      },
    },
  };
  const document = {
    getElementById: (id) => nodes[id],
    createElement: () => ({}),
    addEventListener(event, callback) { ready = callback; },
  };
  const source = readFileSync(new URL("../src/options.js", import.meta.url), "utf8")
    .replace(/^import .*;\n/gm, "");
  const devOps2077Css = readFileSync(new URL("../src/themes/devops-2077.css", import.meta.url), "utf8");
  runInNewContext(source, {
    chrome, document, navigator, toggles: ["toggle"], toggleDefaults: {},
    builtInThemes: [{ id: "builtin-devops-2077", name: "DevOps 2077", css: devOps2077Css }],
    Toast: class { show() {} },
    window: { confirm: () => confirmed },
    crypto: { randomUUID: () => `id-${++nextId}` },
  });
  ready();

  assert.equal(nodes.customCss.value, "custom rules");
  assert.ok(nodes.themeSelect.children.some((option) => option.textContent === "DevOps 2077"));
  nodes.themeSelect.value = "builtin-devops-2077";
  nodes.themeSelect.change();
  assert.equal(store.themeCss, devOps2077Css);
  assert.equal(nodes.deleteTheme.disabled, true);
  assert.equal(store.customCss, "custom rules");
  nodes.themeSelect.value = "";
  nodes.themeSelect.change();
  nodes.themeSelect.value = "new";
  nodes.themeSelect.change();
  nodes.themeName.value = "First";
  nodes.themeCss.value = "first css";
  nodes.saveTheme.click();
  assert.equal(store.activeThemeId, "id-1");
  assert.equal(store.themeCss, "first css");
  assert.equal(store.customCss, "custom rules");

  nodes.themeSelect.value = "new";
  nodes.themeSelect.change();
  nodes.themeName.value = "Second";
  nodes.themeCss.value = "second css";
  nodes.saveTheme.click();
  assert.equal(store.themes.length, 2);
  assert.equal(store.activeThemeId, "id-2");

  writeError = true;
  nodes.themeSelect.value = "id-1";
  nodes.themeSelect.change();
  assert.equal(nodes.themeSelect.value, "id-2");
  assert.equal(nodes.status.textContent, "write failed");
  writeError = false;
  nodes.themeSelect.value = "id-1";
  nodes.themeSelect.change();
  assert.equal(store.themeCss, "first css");
  assert.equal(nodes.themeName.value, "First");

  nodes.themeCss.value = "draft";
  confirmed = false;
  nodes.themeSelect.value = "id-2";
  nodes.themeSelect.change();
  assert.equal(nodes.themeSelect.value, "id-1");
  assert.equal(store.activeThemeId, "id-1");
  confirmed = true;
  nodes.themeSelect.value = "";
  nodes.themeSelect.change();
  assert.equal(store.themeCss, "");
  assert.equal(store.themes.length, 2);

  nodes.themeSelect.value = "id-2";
  nodes.themeSelect.change();
  nodes.deleteTheme.click();
  assert.equal(store.themes.length, 1);
  assert.equal(store.activeThemeId, "");
  assert.equal(store.themeCss, "");

  nodes.themeSelect.value = "builtin-devops-2077";
  nodes.themeSelect.change();
  nodes.themeCss.value = "edited preset";
  nodes.saveTheme.click();
  ready();
  assert.equal(nodes.themeCss.value, "edited preset");
  assert.equal(store.themeCss, "edited preset");
  assert.equal(nodes.deleteTheme.disabled, true);
  assert.equal(store.themes.length, 2);

  // Another options tab adds and activates a theme after this page loaded
  store.themes = [...store.themes, { id: "other", name: "Other", css: "other css" }];
  store.activeThemeId = "other";
  store.themeCss = "other css";
  nodes.themeCss.value = "edited again";
  nodes.saveTheme.click();
  assert.ok(store.themes.some((theme) => theme.id === "other"));
  assert.equal(store.activeThemeId, "builtin-devops-2077");

  nodes.themeSelect.value = "id-1";
  nodes.themeSelect.change();
  store.activeThemeId = "other";
  store.themeCss = "other css";
  nodes.deleteTheme.click();
  assert.ok(!store.themes.some((theme) => theme.id === "id-1"));
  assert.ok(store.themes.some((theme) => theme.id === "other"));
  assert.equal(store.activeThemeId, "other");
  assert.equal(store.themeCss, "other css");

  // The selector changes while a save is still reading storage
  const get = chrome.storage.local.get;
  let finishRead;
  chrome.storage.local.get = (defaults, callback) => { finishRead = () => get(defaults, callback); };
  nodes.themeCss.value = "updated other";
  nodes.saveTheme.click();
  nodes.themeSelect.value = "new";
  nodes.themeSelect.change();
  finishRead();
  chrome.storage.local.get = get;
  assert.equal(store.themes.length, 2);
  assert.equal(store.themes.find((theme) => theme.id === "other").css, "updated other");

  // Writes wait for the cross-tab lock instead of using a stale snapshot
  nodes.themeSelect.value = "other";
  nodes.themeSelect.change();
  manualLock = true;
  nodes.deleteTheme.click();
  assert.ok(store.themes.some((theme) => theme.id === "other"));
  assert.equal(queuedLocks.length, 1);
  store.themes = [...store.themes, { id: "late", name: "Late", css: "late css" }];
  queuedLocks.shift()();
  assert.ok(!store.themes.some((theme) => theme.id === "other"));
  assert.ok(store.themes.some((theme) => theme.id === "late"));
  manualLock = false;

  // Another options tab deletes a theme this page still lists
  store.themes = store.themes.filter((theme) => theme.id !== "late");
  const activeBefore = store.activeThemeId;
  nodes.themeSelect.value = "late";
  nodes.themeSelect.change();
  assert.equal(store.activeThemeId, activeBefore);
  assert.notEqual(store.themeCss, "late css");
  assert.equal(nodes.status.textContent, "That theme no longer exists.");
  assert.ok(!nodes.themeSelect.children.some((option) => option.value === "late"));

  let prevented = false;
  nodes.optionsForm.submit({ preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
});

test("a theme change during startup preserves custom CSS", async () => {
  let onChanged;
  let finishLoad;
  const messages = [];
  const chrome = {
    runtime: {
      sendMessage: async (message) => { messages.push(message); return { ok: true }; },
    },
    storage: {
      onChanged: { addListener: (callback) => { onChanged = callback; } },
      local: { get: (defaults, callback) => { finishLoad = callback; } },
    },
  };
  const source = readFileSync(new URL("../src/inject/custom-css.js", import.meta.url), "utf8")
    .replace(/^import .*;\n/gm, "").replace("export function", "function");
  runInNewContext(`${source}\ninitCustomCss();`, { chrome, browser: chrome, console });
  onChanged({ themeCss: { newValue: "new theme" } }, "local");
  finishLoad({ themeCss: "old theme", customCss: "custom rules" });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(JSON.stringify(messages.at(-1).css), JSON.stringify(["new theme", "custom rules"]));
  assert.equal(JSON.stringify(messages.at(-1).previousCss), JSON.stringify([]));
});
test("changing the theme re-inserts theme then custom CSS as separate stylesheets", async () => {
  let onChanged;
  const messages = [];
  const chrome = {
    runtime: {
      sendMessage: async (message) => { messages.push(message); return { ok: true }; },
    },
    storage: {
      onChanged: { addListener: (callback) => { onChanged = callback; } },
      local: { get: (defaults, callback) => callback({ themeCss: "theme", customCss: "@import url(x.css);" }) },
    },
  };
  const source = readFileSync(new URL("../src/inject/custom-css.js", import.meta.url), "utf8")
    .replace(/^import .*;\n/gm, "").replace("export function", "function");
  runInNewContext(`${source}\ninitCustomCss();`, { chrome, browser: chrome, console });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(JSON.stringify(messages.at(-1).css), JSON.stringify(["theme", "@import url(x.css);"]));

  onChanged({ themeCss: { newValue: "next theme" } }, "local");
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(JSON.stringify(messages.at(-1).previousCss), JSON.stringify(["theme", "@import url(x.css);"]));
  assert.equal(JSON.stringify(messages.at(-1).css), JSON.stringify(["next theme", "@import url(x.css);"]));
});
