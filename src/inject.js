import { debounce, throttle } from "lodash-es";
import { kebabCase } from "change-case";
import { toggles } from "./config.js";
import { logger } from "./inject/logger.js";
import { initToast } from "./inject/toast.js";
import { autoSave, activateAutoSave } from "./inject/autosave.js";
import { activateShowParentAsBreadcrumbs } from "./inject/breadcrumbs.js";
import {
  activateBetterCardStatus,
  checkForTables,
} from "./inject/card-status.js";
import { activateCopyNumberToClipboard } from "./inject/copy-number.js";
import { embedFigma } from "./inject/figma.js";
import { setUpMutationObservers, checkForWorkForm } from "./inject/observers.js";
import { setUpModalDismiss } from "./inject/modal-dismiss.js";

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

class BetterAzureBoards {
  constructor() {
    this.userOptions = {};
    this.eventsAdded = {};

    this.throttledCheckForTables = throttle(() => checkForTables(this), 500);
    this.throttledActivateBetterCardStatus = throttle(
      (target) => activateBetterCardStatus(this, target),
      250,
    );
    this.throttledActivateShowParentAsBreadcrumbs = throttle(
      (target) => activateShowParentAsBreadcrumbs(this, target),
      500,
    );
    this.throttledAutoSave = throttle(autoSave, 500);
    this.throttledActivateAutoSave = throttle(
      () => activateAutoSave(this),
      500,
    );
    this.throttledCheckForWorkForm = throttle(
      () => checkForWorkForm(this),
      500,
    );
    this.throttledActivateCopyNumberToClipboard = throttle(
      (target) => activateCopyNumberToClipboard(this, target),
      1000,
    );
    this.debouncedEmbedFigma = debounce(() => embedFigma(this), 1000);

    setUpMutationObservers(this);
    this.init();
    initToast();
  }

  init() {
    const options = {};

    toggles.forEach((toggle) => {
      options[toggle] = true;
    });

    // TODO: firefox?
    chrome.storage.sync.get(options, (items) => {
      toggles.forEach((toggle) => {
        if (items[toggle]) {
          document.documentElement.classList.add(
            `bab-${kebabCase(toggle)}-enabled`,
          );
        }
      });

      this.userOptions = items;

      if (items.autoSave) {
        this.throttledActivateAutoSave();
      }

      if (items.closeModalByClickingOutside) {
        setUpModalDismiss(this);
      }

      setInterval(() => {
        this.throttledCheckForTables();
        this.throttledCheckForWorkForm();
        if (!this.userOptions.copyNumberToClipboard) {
          logger.debug("copyNumberToClipboard option is disabled");
          return;
        }
        this.throttledActivateCopyNumberToClipboard(document.body);
      }, 2000);

      this.throttledCheckForTables();
      this.throttledCheckForWorkForm();

      document.addEventListener("DOMContentLoaded", () => {
        this.throttledCheckForWorkForm();
        this.throttledCheckForTables();
      });

      window.addEventListener("load", () => {
        this.throttledCheckForWorkForm();
        this.throttledCheckForTables();
      });
    });
  }
}

new BetterAzureBoards();
