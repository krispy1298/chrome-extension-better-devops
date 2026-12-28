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
    toastEl.innerHTML = `
        <div class="d-flex">
          <div class="toast-body">
            ${text}
          </div>
        </div>
      `;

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
