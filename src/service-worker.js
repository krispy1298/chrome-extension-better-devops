import browser from "webextension-polyfill";

browser.runtime.onInstalled.addListener((details) => {
  if (details.reason === "update") {
    browser.tabs.create({ url: browser.runtime.getURL("src/update.html") });
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type !== "updateCustomCss" || !sender.tab?.id) return;

  const target = { tabId: sender.tab.id, frameIds: [sender.frameId] };
  (async () => {
    if (message.previousCss) {
      await chrome.scripting.removeCSS({ target, css: message.previousCss });
    }
    if (message.css) {
      await chrome.scripting.insertCSS({ target, css: message.css });
    }
  })().then(() => sendResponse({ ok: true }), (error) => {
    sendResponse({ error: error.message });
  });
  return true;
});
