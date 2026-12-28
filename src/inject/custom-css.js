let appliedCustomCss = "";
let customCssChanged = false;
let themeCssChanged = false;
let stylesLoaded = false;
let customCssUpdate = Promise.resolve();
let customCss = "";
let themeCss = "";

function updateCustomCss(css) {
  customCssUpdate = customCssUpdate.then(async () => {
    if (css === appliedCustomCss) return;
    const response = await chrome.runtime.sendMessage({
      type: "updateCustomCss",
      previousCss: appliedCustomCss,
      css,
    });
    if (response?.error) throw new Error(response.error);
    appliedCustomCss = css;
  }).catch((error) => {
    console.error("Could not apply custom CSS:", error);
  });
}

export function initCustomCss() {
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === "local" && (changes.customCss || changes.themeCss)) {
      if (changes.customCss) {
        customCssChanged = true;
        customCss = changes.customCss.newValue || "";
      }
      if (changes.themeCss) {
        themeCssChanged = true;
        themeCss = changes.themeCss.newValue || "";
      }
      if (stylesLoaded) updateCustomCss([themeCss, customCss].filter(Boolean).join("\n"));
    }
  });

  chrome.storage.local.get({ customCss: "", themeCss: "" }, (items) => {
    if (chrome.runtime.lastError) {
      console.error("Could not load custom CSS:", chrome.runtime.lastError.message);
    } else {
      if (!customCssChanged) customCss = items.customCss;
      if (!themeCssChanged) themeCss = items.themeCss;
      stylesLoaded = true;
      updateCustomCss([themeCss, customCss].filter(Boolean).join("\n"));
    }
  });
}
