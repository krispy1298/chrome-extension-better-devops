export function setUpModalDismiss(app) {
  if (app.eventsAdded["doc.click.modalDismiss"]) {
    return;
  }

  document.addEventListener("click", (event) => {
    if (event.target.classList.contains("bolt-dialog-callout")) {
      const dialog = event.target.querySelector(".bolt-dialog-callout-content");

      if (dialog) {
        const closeButton = dialog.querySelector(
          "button[aria-label='Close'], button[aria-label='Dismiss']",
        );
        if (closeButton) {
          closeButton.click();
        }
      }
    }
  });
  app.eventsAdded["doc.click.modalDismiss"] = true;
}
