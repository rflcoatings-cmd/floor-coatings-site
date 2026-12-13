// Royal Floor Coatings — shared site behavior
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    initMobileMenu();
    initFaqAccordions();
    initGalleryFilters();
    initFlakeTabs();
    initForms();
    initHeaderScroll();
  });

  function initMobileMenu() {
    var toggle = document.querySelector("[data-menu-toggle]");
    var menu = document.querySelector("[data-mobile-menu]");
    var closeBtn = document.querySelector("[data-menu-close]");
    if (!toggle || !menu) return;
    function open() {
      menu.classList.add("open");
      document.body.classList.add("menu-open");
      toggle.setAttribute("aria-expanded", "true");
    }
    function close() {
      menu.classList.remove("open");
      document.body.classList.remove("menu-open");
      toggle.setAttribute("aria-expanded", "false");
    }
    toggle.addEventListener("click", open);
    if (closeBtn) closeBtn.addEventListener("click", close);
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", close);
    });
  }

  function initHeaderScroll() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    function update() {
      if (window.scrollY > 10) header.style.boxShadow = "0 6px 20px rgba(0,0,0,0.25)";
      else header.style.boxShadow = "none";
    }
    document.addEventListener("scroll", update, { passive: true });
    update();
  }

  function initFaqAccordions() {
    document.querySelectorAll(".faq-item").forEach(function (item) {
      var q = item.querySelector(".faq-q");
      if (!q) return;
      q.addEventListener("click", function () {
        var wasOpen = item.classList.contains("open");
        item.parentElement.querySelectorAll(".faq-item.open").forEach(function (openItem) {
          if (openItem !== item) openItem.classList.remove("open");
        });
        item.classList.toggle("open", !wasOpen);
      });
    });
  }

  function initGalleryFilters() {
    var filters = document.querySelectorAll("[data-filter]");
    var items = document.querySelectorAll("[data-gallery-item]");
    if (!filters.length || !items.length) return;
    filters.forEach(function (btn) {
      btn.addEventListener("click", function () {
        filters.forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        var val = btn.getAttribute("data-filter");
        items.forEach(function (item) {
          var tags = (item.getAttribute("data-tags") || "").split(",");
          item.hidden = val !== "all" && tags.indexOf(val) === -1;
        });
      });
    });
  }

  function initFlakeTabs() {
    var tabs = document.querySelectorAll("[data-flake-tab]");
    var panels = document.querySelectorAll("[data-flake-panel]");
    if (!tabs.length || !panels.length) return;
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var val = tab.getAttribute("data-flake-tab");
        tabs.forEach(function (t) { t.classList.remove("active"); });
        tab.classList.add("active");
        panels.forEach(function (p) {
          p.hidden = p.getAttribute("data-flake-panel") !== val;
        });
      });
    });
  }

  // NOTE FOR DEVELOPER / OWNER:
  // Every lead form on this site submits to FormSubmit.co (https://formsubmit.co),
  // a free, no-account form-to-email relay, targeting the business inbox
  // (RFLcoatings@gmail.com). The FIRST real submission after this site goes
  // live triggers a one-time "Confirm your FormSubmit form" email to that
  // inbox — someone needs to open it and click the confirmation link once.
  // After that, every submission is delivered automatically, formatted as a
  // clean table with the lead's name, phone, email, service, and notes.
  //
  // This handles the EMAIL side of lead delivery out of the box. To also get
  // a text alert on the business cell phone (386) 380-5504 for every new
  // lead, set up a free Zapier "SMS by Zapier" automation once:
  //   1. Create a free account at zapier.com and connect your Gmail.
  //   2. Trigger: "New Email Matching Search" in Gmail — search for
  //      subject:"New Lead from rflcoatings.com".
  //   3. Action: "SMS by Zapier" -> Send SMS -> to (386) 380-5504, with the
  //      lead's name/phone/service pulled from the email body into the text.
  // No Twilio account or coding needed — Zapier's SMS action is free and
  // uses their own number to text you. (A real CRM like GoHighLevel can also
  // replace this whole flow later if you'd rather standardize on one tool.)
  function initForms() {
    document.querySelectorAll("form[data-lead-form]").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var confirmation = form.parentElement.querySelector("[data-form-confirmation]");
        var fields = form.querySelector("[data-form-fields]") || form;
        var errorEl = form.querySelector("[data-form-error]");
        var submitBtn = form.querySelector('button[type="submit"]');
        var endpoint = form.getAttribute("data-formsubmit-ajax") || form.getAttribute("action");

        if (errorEl) errorEl.hidden = true;
        if (submitBtn) {
          submitBtn.dataset.originalText = submitBtn.dataset.originalText || submitBtn.textContent;
          submitBtn.disabled = true;
          submitBtn.textContent = "Sending...";
        }

        if (!endpoint) {
          // No endpoint configured — fall back to the old client-only confirmation
          // so the UI never silently breaks.
          if (confirmation) {
            fields.hidden = true;
            confirmation.hidden = false;
            confirmation.scrollIntoView({ behavior: "smooth", block: "center" });
          }
          return;
        }

        fetch(endpoint, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" }
        })
          .then(function (res) {
            if (!res.ok) throw new Error("Form submission failed: " + res.status);
            return res.json().catch(function () { return {}; });
          })
          .then(function (data) {
            // FormSubmit can answer HTTP 200 while still failing to deliver —
            // e.g. { success: "false", message: "This form needs Activation..." }
            // when the one-time activation link hasn't been clicked yet, or if
            // the destination address is unconfirmed for any other reason.
            // Treat that as a failure so a lead is never silently dropped.
            if (data && (data.success === false || data.success === "false")) {
              throw new Error("FormSubmit reported failure: " + (data.message || "unknown"));
            }
            if (confirmation) {
              fields.hidden = true;
              confirmation.hidden = false;
              confirmation.scrollIntoView({ behavior: "smooth", block: "center" });
            }
          })
          .catch(function () {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = submitBtn.dataset.originalText;
            }
            if (errorEl) {
              errorEl.hidden = false;
              errorEl.scrollIntoView({ behavior: "smooth", block: "center" });
            }
          });
      });
    });
  }
})();
