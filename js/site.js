(() => {
  const menuButton = document.querySelector("#menu-toggle");
  const menu = document.querySelector("#menu-list");

  if (menuButton && menu) {
    menuButton.addEventListener("click", () => {
      const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!isExpanded));
      menuButton.setAttribute(
        "aria-label",
        isExpanded ? "Otwórz menu" : "Zamknij menu",
      );
      menu.classList.toggle("active", !isExpanded);
    });

    menu.addEventListener("click", (event) => {
      if (
        event.target instanceof Element &&
        event.target.closest("a") &&
        window.matchMedia("(max-width: 768px)").matches
      ) {
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Otwórz menu");
        menu.classList.remove("active");
      }
    });
  }

  const currentYear = document.querySelector("#current-year");
  if (currentYear) {
    currentYear.textContent = String(new Date().getFullYear());
  }

  const topButton = document.createElement("button");
  topButton.className = "przycisk-do-gory";
  topButton.type = "button";
  topButton.setAttribute("aria-label", "Wróć na górę strony");
  topButton.title = "Wróć na górę";
  topButton.hidden = true;
  topButton.innerHTML = `
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <ellipse cx="11" cy="17" rx="4" ry="5" />
      <ellipse cx="21" cy="10" rx="4" ry="5" />
      <ellipse cx="32" cy="11" rx="4" ry="5" />
      <ellipse cx="40" cy="19" rx="4" ry="5" />
      <path d="M24 20c-5.8 0-13 7.4-13 13.2 0 4.1 3.2 6.8 7.1 5.2 3.9-1.6 7.9-1.6 11.8 0 3.9 1.6 7.1-1.1 7.1-5.2C37 27.4 29.8 20 24 20Z" />
    </svg>
  `;
  document.body.append(topButton);

  const updateTopButton = () => {
    topButton.hidden = window.scrollY < 320;
  };

  window.addEventListener("scroll", updateTopButton, { passive: true });
  updateTopButton();

  topButton.addEventListener("click", () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.scrollTo(0, 0);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });

  const modal = document.querySelector("#modal");
  const openButton = document.querySelector("#openModal");
  const closeButton = document.querySelector("#closeModal");

  if (!modal || !openButton || !closeButton) {
    return;
  }

  let lastFocusedElement;

  const zamknijModal = () => {
    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    lastFocusedElement?.focus();
  };

  openButton.addEventListener("click", () => {
    lastFocusedElement = document.activeElement;
    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    closeButton.focus();
  });

  closeButton.addEventListener("click", zamknijModal);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      zamknijModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (!modal.classList.contains("show")) {
      return;
    }

    if (event.key === "Escape") {
      zamknijModal();
      return;
    }

    if (event.key === "Tab") {
      const focusableElements = modal.querySelectorAll(
        'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (!modal.contains(document.activeElement)) {
        event.preventDefault();
        firstElement.focus();
      } else if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }
  });
})();
