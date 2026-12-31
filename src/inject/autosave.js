import { logger } from "./logger.js";

export function autoSave() {
  setTimeout(() => {
    const buttons = document.querySelectorAll(
      "#__bolt-save-dialog, #__bolt-save",
    );

    buttons.forEach((button) => {
      if (button.innerText === "Save") {
        button.click();
        button.setAttribute("bab-better-autosaved", "");
        setTimeout(() => {
          button.removeAttribute("bab-better-autosaved");
        }, 1500);
        return;
      }

      const toggle = document.querySelector(
        "[aria-label='More save options'].enabled",
      );

      if (toggle) {
        toggle.click();
        const save = document.getElementById("__bolt-save");
        if (save) {
          save.click();
        }
      }
    });
  }, 250);
}

export function activateAutoSave(app) {
  if (!app.userOptions.autoSave) {
    logger.debug("autoSave option is disabled");
    return;
  }

  const containers = document.querySelectorAll(
    ".work-item-form-dialog,.work-item-form-page",
  );

  containers.forEach((container) => {
    const selectors = [
      "#__bolt-Stat-e-input",
      ".bolt-dropdown-expandable-textfield-input",
      ".rooster-editor",
      ".work-item-attachments-grid",
    ];
    const elements = container.querySelectorAll(
      selectors.map((s) => `${s}:not(.bab-better-autosave)`).join(", "),
    );

    elements.forEach((elem) => {
      elem.classList.add("bab-better-autosave");

      // An editor already in edit mode will not report entering it
      if (elem.classList.contains("rooster-editor") && elem.classList.contains("edit-mode")) {
        elem.babInitialHtml = elem.innerHTML;
      }

      if (elem.closest(".work-item-form-discussion")) {
        return;
      }

      app.cardFieldMutationObserver.observe(elem, {
        attributes: true,
        attributeFilter: ["value", "class", "aria-rowcount"],
      });
    });

    const textFields = container.querySelectorAll(
      ".bolt-textfield-input:not(.bab-better-autosave)",
    );

    textFields.forEach((field) => {
      field.classList.add("bab-better-autosave");
      field.addEventListener("focus", () => {
        field.babInitialValue = field.value;
        logger.debug(
          "Field focused, storing initial value",
          field.babInitialValue,
        );
      });
      field.addEventListener("blur", () => {
        if (
          field.babInitialValue !== undefined &&
          field.babInitialValue === field.value
        ) {
          return;
        }
        logger.debug(
          "Field value changed, triggering autoSave",
          field.babInitialValue,
          field.value,
        );
        app.throttledAutoSave();
      });
    });

    const buttonSelectors = [".bolt-pill.has-remove-button .bolt-pill-button"];

    const buttons = container.querySelectorAll(
      buttonSelectors.map((s) => `${s}:not(.bab-better-autosave)`).join(", "),
    );

    buttons.forEach((button) => {
      button.classList.add("bab-better-autosave");
      button.addEventListener("click", () => {
        app.throttledAutoSave();
      });
    });
  });
}
