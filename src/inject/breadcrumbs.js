import { logger } from "./logger.js";

export function activateShowParentAsBreadcrumbs(app, target = document) {
  if (!app.userOptions.showParentAsBreadcrumbs) {
    logger.debug("showParentAsBreadcrumbs option is disabled");
    return;
  }

  target.querySelectorAll(".link-type-name").forEach((elem) => {
    if (elem.innerText === "Parent") {
      const parent = elem.parentElement.querySelector(
        ".link-type-links .artifact-link-container",
      );
      logger.debug("Found parent link:", parent);
      const header = elem
        .closest(".work-item-form-dialog, .work-item-form-page")
        ?.querySelector(".work-item-form-header");
      if (parent && header && !header.querySelector(".bab-better-parent-link")) {
        const linkClone = parent.cloneNode(true);
        linkClone.querySelector(".artifact-details")?.remove();
        linkClone.querySelector(".remove-item-button-container")?.remove();
        linkClone.classList.add("bab-better-parent-link");
        linkClone.classList.remove("padding-bottom-8");
        linkClone.style.maxWidth = "30%";
        linkClone
          .querySelectorAll("[bab-better-copy-to-clipboard]")
          .forEach((elem) => {
            elem.removeAttribute("bab-better-copy-to-clipboard");
          });
        header.querySelector(".secondary-text").prepend(linkClone);
      }
    }
  });
}
