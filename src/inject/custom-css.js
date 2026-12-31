let appliedStyles = [];
let customCssChanged = false;
let themeCssChanged = false;
let stylesLoaded = false;
let customCssUpdate = Promise.resolve();
let customCss = "";
let themeCss = "";

function updateCustomCss() {
  const styles = [themeCss, customCss].filter(Boolean);
  customCssUpdate = customCssUpdate.then(async () => {
    if (styles.join("\0") === appliedStyles.join("\0")) return;
    const response = await browser.runtime.sendMessage({
      type: "updateCustomCss",
      previousCss: appliedStyles,
      css: styles,
    });
    if (response?.error) throw new Error(response.error);
    appliedStyles = styles;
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
      if (stylesLoaded) updateCustomCss();
    }
  });

  chrome.storage.local.get({ customCss: "", themeCss: "" }, (items) => {
    if (chrome.runtime.lastError) {
      console.error("Could not load custom CSS:", chrome.runtime.lastError.message);
    } else {
      if (!customCssChanged) customCss = items.customCss;
      if (!themeCssChanged) themeCss = items.themeCss;
      stylesLoaded = true;
      updateCustomCss();
    }
  });
}
