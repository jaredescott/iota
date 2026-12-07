(function () {
  "use strict";

  var FORMSPREE_ID = "xyezgapn";

  /* Header scroll + dark-band state */
  var header = document.querySelector(".site-header");
  var darkBands = Array.prototype.slice.call(
    document.querySelectorAll(".section-dark, .site-footer")
  );

  function updateHeaderTheme() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);

    var headerBottom = header.getBoundingClientRect().bottom;
    var overDark = darkBands.some(function (band) {
      var rect = band.getBoundingClientRect();
      return rect.top < headerBottom && rect.bottom > 0;
    });
    header.classList.toggle("is-over-dark", overDark);
  }

  window.addEventListener("scroll", updateHeaderTheme, { passive: true });
  window.addEventListener("resize", updateHeaderTheme);
  updateHeaderTheme();

  /* Mobile nav */
  var navToggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("primary-nav");

  function setNavOpen(open) {
    if (!header || !navToggle) return;
    header.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      setNavOpen(!header.classList.contains("is-open"));
    });
  }

  if (nav) {
    nav.addEventListener("click", function (event) {
      var link = event.target.closest("a");
      if (link) setNavOpen(false);
    });
  }

  window.addEventListener("keydown", function (event) {
    if (event.key === "Escape") setNavOpen(false);
  });

  /* Active section spy */
  var navLinks = document.querySelectorAll("[data-nav]");
  var sectionIds = ["system", "how", "markets", "interest"];
  var sections = sectionIds
    .map(function (id) {
      return document.getElementById(id);
    })
    .filter(Boolean);

  function setActiveNav(id) {
    navLinks.forEach(function (link) {
      var href = link.getAttribute("href") || "";
      link.classList.toggle("is-active", href === "#" + id);
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(
      function (entries) {
        var visible = entries
          .filter(function (entry) {
            return entry.isIntersecting;
          })
          .sort(function (a, b) {
            return b.intersectionRatio - a.intersectionRatio;
          });
        if (visible[0] && visible[0].target.id) {
          setActiveNav(visible[0].target.id);
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: [0.1, 0.25, 0.5] }
    );
    sections.forEach(function (section) {
      spy.observe(section);
    });
  }

  /* Scroll reveal */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    reveals.forEach(function (el) {
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* Interest form */
  var form = document.getElementById("interest-form");
  var statusEl = document.getElementById("form-status");
  var submitBtn = document.getElementById("submit-btn");

  function setStatus(message, kind) {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.classList.remove("is-success", "is-error", "is-setup");
    if (kind) statusEl.classList.add("is-" + kind);
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        setStatus("Please fill in the required fields.", "error");
        return;
      }

      if (!FORMSPREE_ID || FORMSPREE_ID === "YOUR_FORM_ID") {
        setStatus(
          "Form preview ready. Create a free form at formspree.io and replace YOUR_FORM_ID in assets/js/main.js to receive submissions.",
          "setup"
        );
        return;
      }

      submitBtn.disabled = true;
      setStatus("Sending…", null);

      var endpoint = "https://formspree.io/f/" + FORMSPREE_ID;
      var data = new FormData(form);

      fetch(endpoint, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      })
        .then(function (res) {
          if (res.ok) {
            form.reset();
            setStatus("Thanks — we’ll be in touch about what you’d like to count.", "success");
            return;
          }
          return res.json().then(function (body) {
            var msg =
              (body && body.errors && body.errors[0] && body.errors[0].message) ||
              "Something went wrong. Please try again.";
            throw new Error(msg);
          });
        })
        .catch(function (err) {
          setStatus(err.message || "Network error. Please try again.", "error");
        })
        .finally(function () {
          submitBtn.disabled = false;
        });
    });
  }
})();
