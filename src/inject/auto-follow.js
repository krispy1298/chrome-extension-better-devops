import { logger } from "./logger.js";

const FOLLOW_LABEL = /^follow\b/i;

export function autoFollow(app) {
  if (!app?.userOptions.autoFollow) {
    return;
  }

  // Wait for the save to register before following
  setTimeout(() => {
    const button = Array.from(
      document.querySelectorAll("button[aria-label], button[title]"),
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
  if (app.eventsAdded["doc.click.autoFollowComment"]) {
    return;
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest?.("button");
    if (
      button &&
      button.closest(".work-item-form-discussion") &&
      /^(save|add comment|comment)$/i.test(button.innerText.trim())
    ) {
      autoFollow(app);
    }
  });

  app.eventsAdded["doc.click.autoFollowComment"] = true;
}
