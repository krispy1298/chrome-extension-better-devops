import { logger } from "./logger.js";

// Rooster rewrites an empty editor (e.g. "" vs "<div><br></div>") when it is
// focused or blurred, which is not a user edit.
const editorContent = (html) =>
  html.replace(/<[^>]*>/g, "").trim() === "" &&
  !/<(img|table|li|a|iframe|video|hr)\b/i.test(html)
    ? ""
    : html;

export function setUpMutationObservers(app) {
  app.cardFieldMutationObserver = new MutationObserver((mutations) => {
    // Several class records can share one final state; handle each editor once
    const handledEditors = new Set();
    for (const mutation of mutations) {
      const target = mutation.target;
      if (
        target.classList.contains("rooster-editor") &&
        mutation.attributeName === "class" &&
        !target.closest(".work-item-form-discussion")
      ) {
        if (handledEditors.has(target)) {
          continue;
        }
        handledEditors.add(target);
        if (target.classList.contains("edit-mode")) {
          if (target.babInitialHtml === undefined) {
            target.babInitialHtml = target.innerHTML;
          }
          continue;
        }
        // Without a snapshot the editor was never in edit mode (e.g. only
        // clicked or focused), so there is nothing to save.
        const initialHtml = target.babInitialHtml;
        target.babInitialHtml = undefined;
        if (initialHtml !== undefined &&
          editorContent(initialHtml) !== editorContent(target.innerHTML)) {
          app.throttledAutoSave();
        }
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
