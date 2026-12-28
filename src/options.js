import { Toast } from "bootstrap";
import { toggles } from "./config.js";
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
const readLatestThemes = (callback) => {
  chrome.storage.local.get({ themes: [], activeThemeId: "" }, (latest) => {
    if (chrome.runtime.lastError) {
      themeElement("status").textContent = chrome.runtime.lastError.message;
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

const storeThemeChanges = (values, onSuccess) => {
  themesBusy = true;
  updateThemeControls();
  chrome.storage.local.set(values, () => {
    themesBusy = false;
    if (chrome.runtime.lastError) {
      themeElement("status").textContent = chrome.runtime.lastError.message;
      themeElement("themeSelect").value = editingThemeId;
      updateThemeControls();
      return;
    }
    themeElement("status").textContent = "";
    onSuccess();
  });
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
  const theme = themes.find((item) => item.id === selectedId);
  storeThemeChanges({ activeThemeId: selectedId, themeCss: theme?.css || "" }, () => {
    activeThemeId = selectedId;
    renderThemeEditor(selectedId);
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
  readLatestThemes((latest) => {
    const id = editingThemeId === "new" ? crypto.randomUUID() : editingThemeId;
    if (mergeThemes(latest.themes).some((theme) => theme.id !== id && theme.name.toLowerCase() === name.toLowerCase())) {
      themeElement("status").textContent = "A theme with that name already exists.";
      themeElement("themeName").focus();
      return;
    }
    const savedThemes = [...latest.themes.filter((theme) => theme.id !== id), { id, name, css }]
      .filter((theme) => !isBuiltInUnchanged(theme));
    storeThemeChanges({ themes: savedThemes, activeThemeId: id, themeCss: css }, () => {
      themes = mergeThemes(savedThemes);
      activeThemeId = id;
      renderThemeEditor(id);
    });
  });
};

const deleteTheme = () => {
  const theme = themes.find((item) => item.id === editingThemeId);
  if (!theme || builtInThemes.some((builtIn) => builtIn.id === theme.id) ||
      !window.confirm(`Delete theme "${theme.name}"?`)) return;
  readLatestThemes((latest) => {
    const savedThemes = latest.themes.filter((item) => item.id !== theme.id);
    const wasActive = latest.activeThemeId === theme.id;
    const values = { themes: savedThemes };
    if (wasActive) Object.assign(values, { activeThemeId: "", themeCss: "" });
    storeThemeChanges(values, () => {
      themes = mergeThemes(savedThemes);
      activeThemeId = wasActive ? "" : latest.activeThemeId;
      renderThemeEditor(activeThemeId);
    });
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
    options[toggle] = true;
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
