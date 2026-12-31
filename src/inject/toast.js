import { Toast } from "bootstrap";

export function dispatchToast(text, type) {
  window.dispatchEvent(new CustomEvent("bab-toast", { detail: { text, type } }));
}

export function initToast() {
  window.addEventListener("bab-toast", (event) => {
    const { text, type } = event.detail;
    const toastEl = document.createElement("div");
    toastEl.className = `toast align-items-center text-bg-${type} border-0`;
    toastEl.setAttribute("role", "alert");
    toastEl.setAttribute("aria-live", "assertive");
    toastEl.setAttribute("aria-atomic", "true");
    const flex = document.createElement("div");
    flex.className = "d-flex";
    const body = document.createElement("div");
    body.className = "toast-body";
    body.textContent = text;
    flex.appendChild(body);
    toastEl.appendChild(flex);

    const container = document.createElement("div");
    container.classList.add("bab-toast-container");
    container.appendChild(toastEl);
    document.body.appendChild(container);

    const toast = new Toast(toastEl);
    toast.show();

    toastEl.addEventListener("hidden.bs.toast", () => {
      container.remove();
    });
  });
}
