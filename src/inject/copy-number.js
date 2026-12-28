import { logger } from "./logger.js";
import { wrapNodeInElement } from "./dom.js";
import { dispatchToast } from "./toast.js";

export function onCopyNumberToClipboardClick(event) {
  const number = event.target.innerText.replace("#", "").trim();
  navigator.clipboard.writeText(number).then(
    () => {
      const text = `📎 Copied ${number} to clipboard`;
      dispatchToast(text, "success");
      logger.debug(text);
    },
    (err) => {
      const text = "Could not copy text";
      logger.error(text, err);
      dispatchToast(text, "danger");
    },
  );
}

export function activateCopyNumberToClipboard(app, target) {
  if (!app.userOptions.copyNumberToClipboard) {
    logger.debug("copyNumberToClipboard option is disabled");
    return;
  }

  target
    .querySelectorAll(
      ".work-item-form-header .work-item-title-textfield, .artifact-link .artifact-link-id",
    )
    .forEach((elem) => {
      const header = elem.closest(".work-item-form-header, .artifact-link");

      if (
        header?.getAttribute("bab-better-copy-to-clipboard-parent") === "true"
      ) {
        return;
      }

      header.setAttribute("bab-better-copy-to-clipboard-parent", "true");

      const row = elem.closest(".body-xl");
      if (row) {
        if (row.childNodes?.[0]?.nodeType === Node.TEXT_NODE) {
          const node = row.childNodes[0];
          if (/\d+/.test(node.textContent)) {
            const wrapper = wrapNodeInElement(node, "span");

            wrapper.setAttribute("bab-better-copy-to-clipboard", "true");
            wrapper.addEventListener("click", onCopyNumberToClipboardClick);
          }
        }
      }
    });

  target
    .querySelectorAll(".wit-card .selectable-text, .artifact-link-id")
    .forEach((elem) => {
      if (elem.getAttribute("bab-better-copy-to-clipboard") === "true") {
        return;
      }

      elem.setAttribute("bab-better-copy-to-clipboard", "true");
      elem.addEventListener("click", onCopyNumberToClipboardClick);
    });
}
