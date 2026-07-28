(() => {
  "use strict";

  const config = window.TEON_SITE || {};
  const STORAGE_KEY = "teon_consent_v1";
  const VERSION = config.consentVersion || "1.0";
  const MAX_AGE_DAYS = Number(config.consentMaxAgeDays || 180);
  const ANALYTICS_AVAILABLE = Boolean(config.analyticsEnabled);
  const DAY_MS = 24 * 60 * 60 * 1000;

  let lastFocusedElement = null;
  let banner = null;
  let modal = null;
  let toast = null;

  function parseConsent() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const stored = JSON.parse(raw);
      if (stored.version !== VERSION) return null;
      if (!stored.savedAt || Date.now() - new Date(stored.savedAt).getTime() > MAX_AGE_DAYS * DAY_MS) {
        return null;
      }
      return stored;
    } catch {
      return null;
    }
  }

  function storeConsent(analytics) {
    const choice = {
      version: VERSION,
      essential: true,
      analytics: ANALYTICS_AVAILABLE ? Boolean(analytics) : false,
      savedAt: new Date().toISOString()
    };

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(choice));
    } catch {
      // The site still works when local storage is blocked; the notice may reappear.
    }

    applyConsent(choice);
    closeBanner();
    closeModal();
    showToast("Privacy choice saved");
  }

  function applyConsent(choice) {
    document.documentElement.dataset.analyticsConsent = choice.analytics ? "granted" : "denied";
    window.dispatchEvent(new CustomEvent("teon:consent", { detail: choice }));

    /*
     * Optional analytics hook:
     * Load an analytics provider only inside a listener for the `teon:consent`
     * event and only when event.detail.analytics is true. No analytics provider
     * is included in this website by default.
     */
  }

  function createInterface() {
    const analyticsText = ANALYTICS_AVAILABLE
      ? "Optional analytics helps us understand aggregate site usage. It stays off unless you choose to enable it."
      : "We do not currently use analytics or advertising cookies. We only use essential browser storage to remember this choice.";

    const actions = ANALYTICS_AVAILABLE
      ? `
        <button class="consent-button consent-button--neutral" type="button" data-consent-essential>Use essential only</button>
        <button class="consent-button consent-button--ghost" type="button" data-consent-customize>Customize</button>
        <button class="consent-button consent-button--primary" type="button" data-consent-accept>Allow optional analytics</button>
      `
      : `
        <a class="consent-button consent-button--ghost" href="cookies.html">Privacy details</a>
        <button class="consent-button consent-button--primary" type="button" data-consent-essential>Continue</button>
      `;

    banner = document.createElement("section");
    banner.className = "consent-banner";
    banner.setAttribute("aria-label", "Privacy notice");
    banner.hidden = true;
    banner.innerHTML = `
      <div class="consent-banner__inner">
        <div class="consent-banner__copy">
          <p class="consent-kicker">Privacy choices</p>
          <h2>Your privacy, by default</h2>
          <p>${analyticsText}</p>
          <p class="consent-links"><a href="privacy.html">Privacy policy</a><span aria-hidden="true">·</span><a href="cookies.html">Cookie policy</a></p>
        </div>
        <div class="consent-banner__actions">${actions}</div>
      </div>
    `;

    modal = document.createElement("div");
    modal.className = "consent-modal";
    modal.hidden = true;
    modal.innerHTML = `
      <div class="consent-modal__backdrop" data-consent-close></div>
      <section class="consent-panel" role="dialog" aria-modal="true" aria-labelledby="consent-title" tabindex="-1">
        <button class="consent-panel__close" type="button" aria-label="Close privacy settings" data-consent-close>&times;</button>
        <p class="consent-kicker">Privacy settings</p>
        <h2 id="consent-title">Choose what this site may store</h2>
        <p>Essential storage is required to remember your privacy selection. Optional analytics remains disabled unless you enable it.</p>

        <div class="consent-category">
          <div>
            <h3>Essential storage</h3>
            <p>Remembers your privacy preference and supports core site operation.</p>
          </div>
          <span class="consent-status">Always active</span>
        </div>

        <div class="consent-category${ANALYTICS_AVAILABLE ? "" : " is-disabled"}">
          <div>
            <h3>Analytics</h3>
            <p>${ANALYTICS_AVAILABLE ? "Optional, aggregate measurement used to improve the website." : "No analytics provider is currently configured."}</p>
          </div>
          <label class="consent-switch">
            <span class="sr-only">Enable analytics</span>
            <input type="checkbox" data-consent-analytics ${ANALYTICS_AVAILABLE ? "" : "disabled"}>
            <span aria-hidden="true"></span>
          </label>
        </div>

        <div class="consent-panel__footer">
          <a href="cookies.html">Read the cookie policy</a>
          <button class="consent-button consent-button--primary" type="button" data-consent-save>Save choices</button>
        </div>
      </section>
    `;

    toast = document.createElement("div");
    toast.className = "consent-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    toast.hidden = true;

    document.body.append(banner, modal, toast);

    banner.querySelector("[data-consent-essential]")?.addEventListener("click", () => storeConsent(false));
    banner.querySelector("[data-consent-accept]")?.addEventListener("click", () => storeConsent(true));
    banner.querySelector("[data-consent-customize]")?.addEventListener("click", openModal);

    modal.querySelectorAll("[data-consent-close]").forEach((element) => element.addEventListener("click", closeModal));
    modal.querySelector("[data-consent-save]")?.addEventListener("click", () => {
      const analytics = modal.querySelector("[data-consent-analytics]")?.checked || false;
      storeConsent(analytics);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !modal.hidden) closeModal();
      if (event.key === "Tab" && !modal.hidden) trapFocus(event);
    });

    document.querySelectorAll("[data-open-privacy-settings]").forEach((button) => {
      button.addEventListener("click", openModal);
    });
  }

  function openBanner() {
    if (!banner) return;
    banner.hidden = false;
    requestAnimationFrame(() => banner.classList.add("is-visible"));
  }

  function closeBanner() {
    if (!banner || banner.hidden) return;
    banner.classList.remove("is-visible");
    setTimeout(() => {
      banner.hidden = true;
    }, 220);
  }

  function openModal() {
    if (!modal) return;
    lastFocusedElement = document.activeElement;
    const consent = parseConsent();
    const analyticsInput = modal.querySelector("[data-consent-analytics]");
    if (analyticsInput) analyticsInput.checked = Boolean(consent?.analytics);
    modal.hidden = false;
    document.body.classList.add("consent-open");
    requestAnimationFrame(() => {
      modal.classList.add("is-visible");
      modal.querySelector(".consent-panel")?.focus();
    });
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.classList.remove("is-visible");
    document.body.classList.remove("consent-open");
    setTimeout(() => {
      modal.hidden = true;
      if (lastFocusedElement instanceof HTMLElement) lastFocusedElement.focus();
    }, 180);
  }

  function trapFocus(event) {
    const focusable = [...modal.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter((element) => !element.hidden && element.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    requestAnimationFrame(() => toast.classList.add("is-visible"));
    setTimeout(() => {
      toast.classList.remove("is-visible");
      setTimeout(() => {
        toast.hidden = true;
      }, 180);
    }, 2200);
  }

  function initialize() {
    createInterface();
    const consent = parseConsent();
    if (consent) {
      applyConsent(consent);
    } else {
      openBanner();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  } else {
    initialize();
  }
})();
