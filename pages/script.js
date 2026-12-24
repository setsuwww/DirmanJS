const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const command = button.getAttribute("data-copy");
    const status = document.querySelector(".copy-status");

    if (!command || !status) return;

    try {
      await navigator.clipboard.writeText(command);
      button.textContent = "Copied";
      status.textContent = "Command copied to clipboard.";
    } catch {
      button.textContent = "Unavailable";
      status.textContent = "Clipboard access is unavailable in this browser.";
    }

    window.setTimeout(() => {
      button.textContent = "Copy";
    }, 1600);
  });
});

const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());
