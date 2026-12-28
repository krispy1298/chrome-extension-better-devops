import { logger } from "./logger.js";

export function activateBetterCardStatus(app, target) {
  if (!target) {
    logger.debug("No target for betterCardStatus");
    return;
  }

  if (!app.userOptions.moreProminentStateOnCards) {
    logger.debug("moreProminentStateOnCards option is disabled");
    return;
  }

  const cards = target.parentElement.querySelectorAll(
    ".taskboard-card:not(.bab-better-card-state)",
  );

  cards.forEach((card) => {
    card.classList.add("bab-better-card-state");
    const circle = card.querySelector(".work-item-state-circle");

    if (!circle) {
      logger.debug("No circle found for card:", card);
      return;
    }

    const state = circle.closest(".card-work-item-state");

    if (!state) {
      logger.debug("No state element found for circle:", circle);
      return;
    }

    state.setAttribute("style", circle.getAttribute("style"));
  });
}

export function checkForTables(app) {
  const tables = document.querySelectorAll(
    ".bolt-table:not(.bab-better-table)",
  );

  tables.forEach((table) => {
    table.classList.add("bab-better-table");

    if (!app.userOptions.moreProminentStateOnCards) {
      logger.debug("moreProminentStateOnCards option is disabled");
      return;
    }

    app.throttledActivateBetterCardStatus(table);
    app.tableMutationObserver.observe(table, {
      childList: true,
      subtree: true,
    });

    app.throttledActivateCopyNumberToClipboard(table);
  });

  if (!app.eventsAdded["doc.click.betterCardStatus"]) {
    document.body.addEventListener("click", (event) => {
      logger.debug("Click event:", event);

      app.throttledActivateBetterCardStatus(document.body);
    });
    app.eventsAdded["doc.click.betterCardStatus"] = true;
  }
}
