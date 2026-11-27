const header = document.getElementById("site-header");
const menu = document.getElementById("site-menu");
function syncNav() {
  if (!header || !menu) return;
  const inner = header.querySelector(".header-inner");
  header.classList.add("is-wide");
  const fits = inner.scrollWidth <= inner.clientWidth;
  header.classList.toggle("is-wide", fits);
  if (fits) menu.removeAttribute("popover");
  else menu.setAttribute("popover", "auto");
}
if (header) {
  new ResizeObserver(syncNav).observe(header);
  window.addEventListener("DOMContentLoaded", syncNav);
}

const dialog = document.getElementById("plan-dialog");
const openers = [
  document.getElementById("open-plan-nav"),
  document.getElementById("open-plan-hero"),
  document.getElementById("open-plan-founder"),
];
const closeBtn = document.getElementById("close-plan");
openers.forEach((btn) => btn?.addEventListener("click", () => dialog?.showModal()));
closeBtn?.addEventListener("click", () => dialog?.close());

const form = document.getElementById("plan-form");
const status = document.getElementById("o-status");
if (form && status) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.querySelector(":invalid")?.focus();
      status.textContent = "Please fill in your name, clinic, and work email.";
      return;
    }
    status.textContent = `Growth plan queued for ${form.elements.clinic.value.trim()}! Delivered within 72 hours.`;
    form.reset();
  });
}
