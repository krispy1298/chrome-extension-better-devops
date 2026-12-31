import { Toast } from "bootstrap";
import { toggles, toggleDefaults } from "./config.js";
import { builtInThemes } from "./themes/index.js";

let themes = [];
let activeThemeId = "";
let editingThemeId = "";
let themesLoaded = false;
let themesBusy = false;

const themeElement = (id) => document.getElementById(id);

const isBuiltInUnchanged = (theme) => builtInThemes.some((builtIn) =>
  builtIn.id === theme.id && builtIn.name === theme.name && builtIn.css === theme.css);

const mergeThemes = (storedThemes) => [
  ...builtInThemes.map((builtIn) => storedThemes.find((theme) => theme.id === builtIn.id) || builtIn),
  ...storedThemes.filter((theme) => !builtInThemes.some((builtIn) => builtIn.id === theme.id)),
];

// Saves and deletes work from the latest stored data so changes made in
// another options tab are not overwritten by this page's older snapshot.
const readLatestThemes = (callback, onError) => {
  chrome.storage.local.get({ themes: [], activeThemeId: "" }, (latest) => {
    if (chrome.runtime.lastError) {
      themeElement("status").textContent = chrome.runtime.lastError.message;
      onError();
      return;
    }
    callback(latest);
  });
};

const updateThemeControls = () => {
  const disabled = !themesLoaded || themesBusy;
  const editable = editingThemeId !== "";
  themeElement("themeSelect").disabled = disabled;
  themeElement("themeName").disabled = disabled || !editable;
  themeElement("themeCss").disabled = disabled || !editable;
  themeElement("saveTheme").disabled = disabled || !editable;
  themeElement("deleteTheme").disabled = disabled || !editable || editingThemeId === "new" ||
    builtInThemes.some((theme) => theme.id === editingThemeId);
  const activeTheme = themes.find((theme) => theme.id === activeThemeId);
  themeElement("activeTheme").textContent = `Active: ${activeTheme ? activeTheme.name : "No theme"}`;
};

const renderThemeEditor = (themeId) => {
  editingThemeId = themeId;
  const select = themeElement("themeSelect");
  select.replaceChildren();
  [["", "No theme"], ...themes.map((theme) => [theme.id, theme.name]), ["new", "New theme..."]].forEach(([value, name]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = name;
    select.appendChild(option);
  });
  select.value = themeId;
  const theme = themes.find((item) => item.id === themeId);
  themeElement("themeName").value = theme?.name || "";
  themeElement("themeCss").value = theme?.css || "";
  updateThemeControls();
};

const hasUnsavedThemeChanges = () => {
  if (!editingThemeId) return false;
  const theme = themes.find((item) => item.id === editingThemeId);
  return themeElement("themeName").value !== (theme?.name || "") ||
    themeElement("themeCss").value !== (theme?.css || "");
};

const storeThemeChanges = (values, onSuccess, onFinish = () => {}) => {
  themesBusy = true;
  updateThemeControls();
  chrome.storage.local.set(values, () => {
    themesBusy = false;
    if (chrome.runtime.lastError) {
      themeElement("status").textContent = chrome.runtime.lastError.message;
      themeElement("themeSelect").value = editingThemeId;
      updateThemeControls();
      onFinish();
      return;
    }
    themeElement("status").textContent = "";
    onSuccess();
    onFinish();
  });
};

// Read-modify-write of the stored themes runs under a lock shared by every
// options page, so two tabs cannot overwrite each other's saves or deletes.
// compute(latest) returns { values, apply } to store, or null to abort.
const updateStoredThemes = (compute) => {
  // Disable the controls before waiting for the lock so edits made while
  // queued cannot be replaced when the queued operation finally runs.
  themesBusy = true;
  updateThemeControls();
  const run = () => new Promise((release) => {
    const finish = () => {
      themesBusy = false;
      updateThemeControls();
      release();
    };
    readLatestThemes((latest) => {
      const result = compute(latest);
      if (!result) {
        finish();
        return;
      }
      storeThemeChanges(result.values, result.apply, finish);
    }, finish);
  });
  return globalThis.navigator?.locks ? navigator.locks.request("bab-theme-update", run) : run();
};

const selectTheme = () => {
  const selectedId = themeElement("themeSelect").value;
  if (hasUnsavedThemeChanges() && !window.confirm("Discard unsaved theme changes?")) {
    themeElement("themeSelect").value = editingThemeId;
    return;
  }
  if (selectedId === "new") {
    renderThemeEditor(selectedId);
    return;
  }
  updateStoredThemes((latest) => {
    const latestThemes = mergeThemes(latest.themes);
    const theme = latestThemes.find((item) => item.id === selectedId);
    if (selectedId && !theme) {
      // Deleted in another options tab: refresh instead of re-activating it
      themes = latestThemes;
      activeThemeId = latest.activeThemeId;
      renderThemeEditor(themes.some((item) => item.id === activeThemeId) ? activeThemeId : "");
      themeElement("status").textContent = "That theme no longer exists.";
      return null;
    }
    return {
      values: { activeThemeId: selectedId, themeCss: theme?.css || "" },
      apply: () => {
        themes = latestThemes;
        activeThemeId = selectedId;
        renderThemeEditor(selectedId);
      },
    };
  });
};

const saveTheme = () => {
  const name = themeElement("themeName").value.trim();
  const css = themeElement("themeCss").value;
  if (!name) {
    themeElement("status").textContent = "Enter a theme name.";
    themeElement("themeName").focus();
    return;
  }
  const id = editingThemeId === "new" ? crypto.randomUUID() : editingThemeId;
  updateStoredThemes((latest) => {
    if (mergeThemes(latest.themes).some((theme) => theme.id !== id && theme.name.toLowerCase() === name.toLowerCase())) {
      themeElement("status").textContent = "A theme with that name already exists.";
      themeElement("themeName").focus();
      return null;
    }
    const savedThemes = [...latest.themes.filter((theme) => theme.id !== id), { id, name, css }]
      .filter((theme) => !isBuiltInUnchanged(theme));
    return {
      values: { themes: savedThemes, activeThemeId: id, themeCss: css },
      apply: () => {
        themes = mergeThemes(savedThemes);
        activeThemeId = id;
        renderThemeEditor(id);
      },
    };
  });
};

const deleteTheme = () => {
  const theme = themes.find((item) => item.id === editingThemeId);
  if (!theme || builtInThemes.some((builtIn) => builtIn.id === theme.id) ||
      !window.confirm(`Delete theme "${theme.name}"?`)) return;
  updateStoredThemes((latest) => {
    const savedThemes = latest.themes.filter((item) => item.id !== theme.id);
    const wasActive = latest.activeThemeId === theme.id;
    const values = { themes: savedThemes };
    if (wasActive) Object.assign(values, { activeThemeId: "", themeCss: "" });
    return {
      values,
      apply: () => {
        themes = mergeThemes(savedThemes);
        activeThemeId = wasActive ? "" : latest.activeThemeId;
        renderThemeEditor(activeThemeId);
      },
    };
  });
};

// Saves options to chrome.storage
const saveOptions = () => {
  const toast = new Toast(document.getElementById("success-toast"));

  const options = {};

  toggles.forEach((toggle) => {
    options[toggle] = document.getElementById(toggle).checked;
  });

  chrome.storage.sync.set(options, () => {
    if (chrome.runtime.lastError) {
      document.getElementById("status").textContent = chrome.runtime.lastError.message;
      return;
    }

    chrome.storage.local.set({ customCss: document.getElementById("customCss").value }, () => {
      if (chrome.runtime.lastError) {
        document.getElementById("status").textContent = chrome.runtime.lastError.message;
        return;
      }

      document.getElementById("status").textContent = "";
      toast.show();
    });
  });
};

// Restores select box and checkbox state using the preferences
// stored in chrome.storage.
const restoreOptions = () => {
  const options = {};

  toggles.forEach((toggle) => {
    options[toggle] = toggleDefaults[toggle] ?? true;
  });

  chrome.storage.sync.get(options, (items) => {
    if (chrome.runtime.lastError) {
      document.getElementById("status").textContent = chrome.runtime.lastError.message;
      document.getElementById("content").classList.add("show");
      return;
    }

    toggles.forEach((toggle) => {
      document.getElementById(toggle).checked = items[toggle];
    });

    chrome.storage.local.get({ customCss: "", themes: [], activeThemeId: "" }, (localItems) => {
      if (chrome.runtime.lastError) {
        document.getElementById("status").textContent = chrome.runtime.lastError.message;
      } else {
        document.getElementById("customCss").value = localItems.customCss;
        themes = mergeThemes(localItems.themes);
        activeThemeId = localItems.activeThemeId;
        themesLoaded = true;
        renderThemeEditor(activeThemeId);
        document.getElementById("save").disabled = false;
      }
      document.getElementById("content").classList.add("show");
    });
  });
};

document.addEventListener("DOMContentLoaded", restoreOptions);
document.getElementById("save").addEventListener("click", saveOptions);
// Saving is handled by the buttons; Enter must not submit and reload the form
themeElement("optionsForm")?.addEventListener("submit", (event) => event.preventDefault());
themeElement("themeSelect").addEventListener("change", selectTheme);
themeElement("saveTheme").addEventListener("click", saveTheme);
themeElement("deleteTheme").addEventListener("click", deleteTheme);
