import { uniq, flattenDeep } from "lodash-es";
import { logger } from "./logger.js";

export function embedFigma(app) {
  if (!app.userOptions.embedFigma) {
    logger.debug("embedFigma option is disabled");
    return;
  }

  document
    .querySelectorAll(
      ".work-item-form-collapsible-section-content .rooster-editor:not(.edit-mode)",
    )
    .forEach((editor) => {
      let figmas = uniq(
        flattenDeep([
          ...editor.innerText.matchAll(
            /(http.+figma\.com\/[file|design][^\s<>]+\?[^\s<>]+)/g,
          ),
        ]),
      );

      figmas = figmas.map((url) =>
        url.replace("www.figma.com", "embed.figma.com"),
      );

      if (figmas.length === 0) {
        return;
      }

      logger.debug("Found Figma URLs:", figmas);

      const section = editor.closest(
        ".work-item-form-collapsible-section-content",
      );

      if (!section.querySelector(".bab-figma-embeds")) {
        const container = document.createElement("div");
        container.classList.add("bab-figma-embeds");
        section.appendChild(container);
      }

      figmas.forEach((url) => {
        const src = new URL(url);
        src.searchParams.set("embed-host", "azureboards");
        if (
          !section.querySelector(
            `.bab-figma-embeds iframe[src="${src.toString()}"]`,
          )
        ) {
          const iframe = document.createElement("iframe");
          iframe.src = src.toString();
          iframe.style.width = "100%";
          iframe.style.height = "500px";
          iframe.style.border = "1px solid #ccc";
          iframe.style.borderRadius = "4px";
          iframe.style.marginTop = "16px";
          section.querySelector(".bab-figma-embeds").appendChild(iframe);
        } else {
          logger.debug("Figma embed already exists for URL:", url);
        }
      });
    });
}
