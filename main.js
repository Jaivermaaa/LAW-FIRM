// ============================================================
// Shared behaviour: mobile nav + the disclaimer gateway.
// The gateway is unskippable: no close button, no click-outside
// dismissal. It reappears once per browser session (sessionStorage),
// not once per page, so it only interrupts the first page a visitor
// lands on and never again until they close the tab.
// ============================================================

(function () {
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }
})();

(function () {
  var STORAGE_KEY = "ga_disclaimer_ack_v1";
  var overlay = document.getElementById("gate-overlay");
  if (!overlay) return;

  var alreadyAcked = false;
  try {
    alreadyAcked = sessionStorage.getItem(STORAGE_KEY) === "1";
  } catch (e) {
    // sessionStorage unavailable (private browsing etc.) — fail open
    // rather than trap the visitor with no way to proceed.
    alreadyAcked = true;
  }

  if (alreadyAcked) {
    overlay.hidden = true;
  } else {
    document.body.classList.add("gate-locked");
  }

  var agreeBtn = document.getElementById("gate-agree");
  var declineBtn = document.getElementById("gate-decline");

  if (agreeBtn) {
    agreeBtn.addEventListener("click", function () {
      try { sessionStorage.setItem(STORAGE_KEY, "1"); } catch (e) {}
      overlay.hidden = true;
      document.body.classList.remove("gate-locked");
    });
  }

  if (declineBtn) {
    declineBtn.addEventListener("click", function () {
      window.location.href = "https://www.barcouncilofindia.org/";
    });
  }

  // Trap focus loosely: keep it simple and reliable rather than a
  // full focus-trap implementation — Escape and outside clicks do
  // nothing, which is the point of an unskippable gate.
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !overlay.hidden) {
      e.preventDefault();
    }
  });
})();
