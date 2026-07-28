(() => {
  "use strict";

  const config = window.TEON_SITE || {};

  const qs = (selector, scope = document) => scope.querySelector(selector);
  const qsa = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  function populateConfiguration() {
    qsa("[data-config-text]").forEach((element) => {
      const key = element.dataset.configText;
      if (config[key]) element.textContent = config[key];
    });

    qsa("[data-config-email]").forEach((element) => {
      const key = element.dataset.configEmail;
      const email = config[key];
      if (!email) return;
      element.textContent = email;
      if (element.tagName === "A") element.href = `mailto:${email}`;
    });

    qsa("[data-current-year]").forEach((element) => {
      element.textContent = new Date().getFullYear().toString();
    });
  }

  function setupMobileNavigation() {
    const toggle = qs("[data-nav-toggle]");
    const menu = qs("[data-nav-menu]");
    if (!toggle || !menu) return;

    const closeMenu = () => {
      toggle.setAttribute("aria-expanded", "false");
      menu.classList.remove("is-open");
      document.body.classList.remove("nav-open");
    };

    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      menu.classList.toggle("is-open", !open);
      document.body.classList.toggle("nav-open", !open);
    });

    qsa("a", menu).forEach((link) => link.addEventListener("click", closeMenu));

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 860) closeMenu();
    });
  }

  function setupHeaderState() {
    const header = qs("[data-site-header]");
    if (!header) return;
    const update = () => header.classList.toggle("is-scrolled", window.scrollY > 12);
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  function setupRevealAnimations() {
    const items = qsa("[data-reveal]");
    if (!items.length) return;

    if (
      !window.IntersectionObserver ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }

    document.documentElement.classList.add("reveal-ready");

    const observer = new IntersectionObserver(
      (entries, instance) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          instance.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px" }
    );

    items.forEach((item) => observer.observe(item));
  }

  function setupCopyEmail() {
    qsa("[data-copy-email]").forEach((button) => {
      button.addEventListener("click", async () => {
        const key = button.dataset.copyEmail || "contactEmail";
        const email = config[key];
        if (!email || !navigator.clipboard) return;
        try {
          await navigator.clipboard.writeText(email);
          const original = button.textContent;
          button.textContent = "Email copied";
          setTimeout(() => {
            button.textContent = original;
          }, 1800);
        } catch {
          window.location.href = `mailto:${email}`;
        }
      });
    });
  }

  function setupActiveNavigation() {
    const page = document.body.dataset.page;
    if (!page) return;
    qsa(`[data-nav-page="${page}"]`).forEach((link) => link.setAttribute("aria-current", "page"));
  }

  populateConfiguration();
  setupMobileNavigation();
  setupHeaderState();
  setupRevealAnimations();
  setupCopyEmail();
  setupActiveNavigation();
})();
