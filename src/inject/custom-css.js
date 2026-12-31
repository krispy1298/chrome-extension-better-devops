let appliedStyles = [];
let customCssChanged = false;
let themeCssChanged = false;
let stylesLoaded = false;
let customCss = "";
let themeCss = "";
const styleElements = [];

// Each entry is its own <style> so a custom @import stays valid, and order
// matters: the theme goes in first, custom CSS last.
function updateCustomCss() {
  const styles = [themeCss, customCss].filter(Boolean);
  if (styles.join("\0") === appliedStyles.join("\0")) return;
  for (const element of styleElements.splice(0)) element.remove();
  for (const css of styles) {
    const element = document.createElement("style");
    element.textContent = css;
    (document.head || document.documentElement).append(element);
    styleElements.push(element);
  }
  appliedStyles = styles;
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
