import { logger } from "./logger.js";

const FOLLOW_LABEL = /^follow\b/i;
const FORM_SELECTOR = ".work-item-form-dialog, .work-item-form-page";
const SAVE_SELECTOR = "#__bolt-save-dialog, #__bolt-save";
const COMMENT_LABEL = /^(save|add comment|comment)$/i;

// A dialog is shown on top of the page, so prefer it when the trigger is not
// inside a form itself.
function findForm(trigger) {
  return (
    trigger.closest(FORM_SELECTOR) ||
    document.querySelector(".work-item-form-dialog") ||
    document.querySelector(".work-item-form-page")
  );
}

export function autoFollow(app, form) {
  if (!app?.userOptions.autoFollow || !form) {
    return;
  }

  // Wait for the save to register before following
  setTimeout(() => {
    // The user navigated away or closed the dialog in the meantime
    if (!form.isConnected) {
      return;
    }

    const button = Array.from(
      form.querySelectorAll("button[aria-label], button[title]"),
    ).find((b) =>
      FOLLOW_LABEL.test(b.getAttribute("aria-label") || b.title || ""),
    );

    if (button && !button.disabled) {
      logger.debug("Auto-following work item");
      button.click();
    }
  }, 750);
}

export function activateAutoFollow(app) {
  if (app.eventsAdded["doc.click.autoFollow"]) {
    return;
  }

  // Covers manual saves, auto-saves (which click Save) and comments
  document.addEventListener("click", (event) => {
    const button = event.target.closest?.("button");
    if (!button) {
      return;
    }

    const isSave = button.matches(SAVE_SELECTOR);
    const isComment =
      button.closest(".work-item-form-discussion") &&
      COMMENT_LABEL.test(button.innerText.trim());

    if (isSave || isComment) {
      autoFollow(app, findForm(button));
    }
  });

  app.eventsAdded["doc.click.autoFollow"] = true;
}
