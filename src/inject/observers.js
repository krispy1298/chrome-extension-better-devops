import { logger } from "./logger.js";

export function setUpMutationObservers(app) {
  app.cardFieldMutationObserver = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (
        mutation.target.classList.contains("rooster-editor") &&
        mutation.attributeName === "class" &&
        !mutation.target.classList.contains("edit-mode") &&
        !mutation.target.closest(".work-item-form-discussion")
      ) {
        app.throttledAutoSave();
      } else if (["value", "aria-rowcount"].includes(mutation.attributeName)) {
        app.throttledAutoSave();
      }
    }
  });

  app.workFormMutationObserver = new MutationObserver((mutations) => {
    app.throttledActivateAutoSave();
    mutations.forEach((mutation) => {
      const { target } = mutation;
      if (
        target.classList.contains("bolt-portal-host") ||
        target.classList.contains("region-page")
      ) {
        app.workFormMutationObserver.observe(target, {
          childList: true,
          subtree: true,
        });
      }
      app.throttledActivateShowParentAsBreadcrumbs(target);
      app.throttledActivateCopyNumberToClipboard(target);

      if (target.closest(".bab-figma-embeds")) {
        return;
      }

      if (!app.userOptions.embedFigma) {
        logger.debug("embedFigma option is disabled");
        return;
      }

      app.debouncedEmbedFigma();
    });
  });

  app.tableMutationObserver = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      const { target } = mutation;
      if (target.classList.contains("taskboard-card")) {
        app.throttledActivateBetterCardStatus(target.parentElement);
        app.throttledActivateCopyNumberToClipboard(target.parentElement);
      }
    });
  });
}

export function checkForWorkForm(app) {
  const workForms = document.querySelectorAll(
    ".bolt-portal-host, .work-item-form-expanded-section-container, .work-item-form-page, .region-page",
  );

  app.workFormMutationObserver.observe(document.body, {
    childList: true,
    subtree: true,
  });

  workForms.forEach((form) => {
    if (!form.classList.contains("bab-better-portal-host")) {
      form.classList.add("bab-better-portal-host");
      app.throttledActivateShowParentAsBreadcrumbs(form);
      app.throttledActivateCopyNumberToClipboard(form);
      app.workFormMutationObserver.observe(form, {
        childList: true,
        subtree: true,
      });
    }
  });
}
