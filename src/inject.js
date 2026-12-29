import { debounce, throttle } from "lodash-es";
import { kebabCase } from "change-case";
import { toggles, toggleDefaults } from "./config.js";
import { logger } from "./inject/logger.js";
import { initToast } from "./inject/toast.js";
import { autoSave, activateAutoSave } from "./inject/autosave.js";
import { activateShowParentAsBreadcrumbs } from "./inject/breadcrumbs.js";
import {
  activateBetterCardStatus,
  checkForTables,
} from "./inject/card-status.js";
import { activateCopyNumberToClipboard } from "./inject/copy-number.js";
import { activateAutoFollow, autoFollow } from "./inject/auto-follow.js";
import { embedFigma } from "./inject/figma.js";
import { setUpMutationObservers, checkForWorkForm } from "./inject/observers.js";
import { setUpModalDismiss } from "./inject/modal-dismiss.js";
import { initCustomCss } from "./inject/custom-css.js";

initCustomCss();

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
    this.throttledAutoSave = throttle(() => autoSave(this), 500);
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
      options[toggle] = toggleDefaults[toggle] ?? true;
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

      if (items.autoFollow) {
        activateAutoFollow(this);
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
