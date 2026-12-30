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

  // The real Follow button has no aria-label or title, only its text
  const labelOf = (b) =>
    (b.getAttribute("aria-label") || b.title || b.innerText || "").trim();
  let button = Array.from(
    form.querySelectorAll("button[aria-label], button[title], #__bolt-follow"),
  ).find((b) => FOLLOW_LABEL.test(labelOf(b)));

  // The page header's Follow button can sit outside the form element
  if (!button && !form.matches?.(".work-item-form-dialog")) {
    const header = document.getElementById("__bolt-follow");
    if (header && FOLLOW_LABEL.test(labelOf(header))) {
      button = header;
    }
  }

  if (button && !button.disabled) {
    logger.debug("Auto-following work item");
    button.click();
  }
}

export function activateAutoFollow(app) {
  if (app.eventsAdded["doc.click.autoFollow"]) {
    return;
  }

  // Covers manual saves, auto-saves (which click Save) and comments. Runs in
  // the capture phase, before the save can close a dialog, so the form that
  // was saved is still there to follow.
  document.addEventListener(
    "click",
    (event) => {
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
    },
    true,
  );

  app.eventsAdded["doc.click.autoFollow"] = true;
}
