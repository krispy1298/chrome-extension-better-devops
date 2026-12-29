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

const runAutoFollow = (enabled, buttons) => runInNewContext(
  `${readFileSync(new URL("../src/inject/auto-follow.js", import.meta.url), "utf8")
    .replace(/^import .*;\n/gm, "").replace(/^export /gm, "")}\nautoFollow({ userOptions: { autoFollow: ${enabled} } });`,
  {
    logger: { debug() {} },
    setTimeout: (fn) => fn(),
    document: { querySelectorAll: () => buttons },
  },
);

test("auto follow clicks only the Follow button when enabled", () => {
  const following = followButton("Following");
  const unfollow = followButton("Unfollow");
  const follow = followButton("Follow this work item");
  runAutoFollow(true, [following, unfollow, follow]);
  assert.deepEqual([following.clicked, unfollow.clicked, follow.clicked], [0, 0, 1]);
});

test("auto follow does nothing when disabled", () => {
  const follow = followButton("Follow");
  runAutoFollow(false, [follow]);
  assert.equal(follow.clicked, 0);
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

test("rich text editor auto-saves only when content changed in edit mode", () => {
  const enter = (e) => e.classList.add("edit-mode");
  const leave = (e) => e.classList.remove("edit-mode");
  assert.equal(runEditor([enter, leave]), 0);
  assert.equal(runEditor([enter, (e) => { e.innerHTML = "<p>y</p>"; }, leave]), 1);
});
