import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const classList = (initial = []) => {
  const set = new Set(initial);
  return { add: (c) => set.add(c), remove: (c) => set.delete(c), contains: (c) => set.has(c) };
};

const followButton = (label, extra = {}) => ({
  getAttribute: () => label, title: "", disabled: false, clicked: 0,
  click() { this.clicked++; }, ...extra,
});

const autoFollowSource = readFileSync(new URL("../src/inject/auto-follow.js", import.meta.url), "utf8")
  .replace(/^import .*;\n/gm, "").replace(/^export /gm, "");

const form = (buttons, connected = true) => ({ isConnected: connected, querySelectorAll: () => buttons });

const runAutoFollow = (enabled, target) => runInNewContext(
  `${autoFollowSource}\nautoFollow({ userOptions: { autoFollow: ${enabled} } }, target);`,
  { logger: { debug() {} }, setTimeout: (fn) => fn(), target },
);

test("auto follow clicks only the Follow button when enabled", () => {
  const following = followButton("Following");
  const unfollow = followButton("Unfollow");
  const follow = followButton("Follow this work item");
  runAutoFollow(true, form([following, unfollow, follow]));
  assert.deepEqual([following.clicked, unfollow.clicked, follow.clicked], [0, 0, 1]);
});

test("auto follow finds a Follow button that only has text", () => {
  const follow = followButton("", { innerText: " Follow " });
  const following = followButton("", { innerText: "Following" });
  runAutoFollow(true, form([following, follow]));
  assert.deepEqual([following.clicked, follow.clicked], [0, 1]);
});

test("auto follow does nothing when disabled", () => {
  const follow = followButton("Follow");
  runAutoFollow(false, form([follow]));
  assert.equal(follow.clicked, 0);
  runAutoFollow(true, form([follow]));
  assert.equal(follow.clicked, 1);
});

test("auto follow follows manual saves in the item that was saved, not another form", () => {
  let onClick;
  const dialogFollow = followButton("Follow");
  const pageFollow = followButton("Follow");
  const dialog = { isConnected: true, querySelectorAll: () => [dialogFollow] };
  const page = { isConnected: true, querySelectorAll: () => [pageFollow] };
  const save = {
    matches: () => true,
    closest: () => null,
  };
  const app = { userOptions: { autoFollow: true }, eventsAdded: {} };
  runInNewContext(`${autoFollowSource}\nactivateAutoFollow(app);`, {
    logger: { debug() {} }, app, setTimeout: (fn) => fn(),
    document: {
      addEventListener: (name, fn, capture) => { assert.equal(capture, true); onClick = fn; },
      querySelector: (selector) => (selector === ".work-item-form-dialog" ? dialog : page),
    },
  });
  onClick({ target: { closest: () => save } });
  assert.deepEqual([dialogFollow.clicked, pageFollow.clicked], [1, 0]);
});

const runAutoSaveField = (edit) => {
  const handlers = {};
  const field = {
    value: "a",
    classList: classList(),
    addEventListener: (name, fn) => { handlers[name] = fn; },
  };
  const container = {
    querySelectorAll: (selector) => (selector.startsWith(".bolt-textfield-input") ? [field] : []),
  };
  let saves = 0;
  const app = {
    userOptions: { autoSave: true },
    cardFieldMutationObserver: { observe() {} },
    throttledAutoSave: () => { saves++; },
  };
  const { activateAutoSave } = (() => {
    const source = readFileSync(new URL("../src/inject/autosave.js", import.meta.url), "utf8")
      .replace(/^import .*;\n/gm, "").replace(/^export /gm, "");
    return runInNewContext(`${source}\n({ activateAutoSave })`, {
      logger: { debug() {} }, autoFollow() {},
      document: { querySelectorAll: () => [container] },
    });
  })();
  activateAutoSave(app);
  handlers.focus();
  edit(field);
  handlers.blur();
  return saves;
};

test("text field blur only auto-saves when the value changed", () => {
  assert.equal(runAutoSaveField(() => {}), 0);
  assert.equal(runAutoSaveField((field) => { field.value = "b"; }), 1);
});

const runEditor = (steps) => {
  let callback;
  let saves = 0;
  const app = { throttledAutoSave: () => { saves++; } };
  const source = readFileSync(new URL("../src/inject/observers.js", import.meta.url), "utf8")
    .replace(/^import .*;\n/gm, "").replace(/^export /gm, "");
  runInNewContext(`${source}\nsetUpMutationObservers(app);`, {
    logger: { debug() {} }, app,
    MutationObserver: class { constructor(cb) { callback ??= cb; } },
  });
  const editor = {
    innerHTML: "<p>x</p>",
    classList: classList(["rooster-editor"]),
    closest: () => null,
  };
  for (const step of steps) {
    step(editor);
    callback([{ target: editor, attributeName: "class" }]);
  }
  return saves;
};

const runEmptyEditor = (finalHtml = "<div><br></div>") => {
  let saves = 0;
  let callback;
  const source = readFileSync(new URL("../src/inject/observers.js", import.meta.url), "utf8")
    .replace(/^import .*;\n/gm, "").replace(/^export /gm, "");
  runInNewContext(`${source}\nsetUpMutationObservers(app);`, {
    logger: { debug() {} }, app: { throttledAutoSave: () => { saves++; } },
    MutationObserver: class { constructor(cb) { callback ??= cb; } },
  });
  const editor = { innerHTML: "", classList: classList(["rooster-editor"]), closest: () => null };
  editor.classList.add("edit-mode");
  callback([{ target: editor, attributeName: "class" }]);
  editor.innerHTML = finalHtml;
  editor.classList.remove("edit-mode");
  callback([{ target: editor, attributeName: "class" }]);
  return saves;
};

test("rich text editor auto-saves only when content changed in edit mode", () => {
  const enter = (e) => e.classList.add("edit-mode");
  const leave = (e) => e.classList.remove("edit-mode");
  assert.equal(runEditor([enter, leave]), 0);
  assert.equal(runEditor([enter, (e) => { e.innerHTML = "<p>y</p>"; }, leave]), 1);
  // Rooster normalizes an empty editor's markup when it is focused
  assert.equal(runEmptyEditor(), 0);
  assert.equal(runEmptyEditor("<hr>"), 1);
  // Only clicking or focusing the editor changes its classes, never edit mode
  assert.equal(runEditor([(e) => e.classList.add("focused"), (e) => e.classList.remove("focused")]), 0);
});

test("one batch of class mutations for an untouched editor does not save", () => {
  let callback;
  let saves = 0;
  const app = { throttledAutoSave: () => { saves++; } };
  const source = readFileSync(new URL("../src/inject/observers.js", import.meta.url), "utf8")
    .replace(/^import .*;\n/gm, "").replace(/^export /gm, "");
  runInNewContext(`${source}\nsetUpMutationObservers(app);`, {
    logger: { debug() {} }, app,
    MutationObserver: class { constructor(cb) { callback ??= cb; } },
  });
  const editor = { innerHTML: "<p>x</p>", classList: classList(["rooster-editor"]), closest: () => null };
  editor.classList.add("edit-mode");
  callback([{ target: editor, attributeName: "class" }]);
  editor.classList.remove("edit-mode");
  callback([
    { target: editor, attributeName: "class" },
    { target: editor, attributeName: "class" },
  ]);
  assert.equal(saves, 0);
});
