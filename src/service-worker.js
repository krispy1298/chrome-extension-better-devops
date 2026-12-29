import browser from "webextension-polyfill";

browser.runtime.onInstalled.addListener((details) => {
  if (details.reason === "update") {
    browser.tabs.create({ url: browser.runtime.getURL("src/update.html") });
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type !== "updateCustomCss" || !sender.tab?.id) return;

  const target = { tabId: sender.tab.id, frameIds: [sender.frameId] };
  // Each entry is its own stylesheet so a custom @import stays valid, and
  // order matters: the theme goes in first, custom CSS last.
  (async () => {
    for (const css of message.previousCss) {
      await chrome.scripting.removeCSS({ target, css });
    }
    for (const css of message.css) {
      await chrome.scripting.insertCSS({ target, css });
    }
  })().then(() => sendResponse({ ok: true }), (error) => {
    sendResponse({ error: error.message });
  });
  return true;
});
