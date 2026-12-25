// ============================================================
// Advocate detail modal — tapping a card on the "Three advocates,
// one chamber" section opens a small dialog with the full name,
// credentials, and direct phone/email. Unlike the disclaimer
// gateway, this one is a normal dismissible dialog: close button,
// Escape, or clicking outside the card all close it.
// ============================================================

(function () {
  var DATA = {
    ramesh: {
      name: "Ramesh M. Gianchandani",
      initials: "RG",
      degrees: "B.Com., LL.B., LL.M., D.L.P., D.T.P., P.G.C. (Cyber Law), GDC & A",
      role: "Advocate & Notary · Addl. Govt. Pleader / Asst. Public Prosecutor",
      bio: "Advocate and Notary, and Additional Government Pleader / Assistant Public Prosecutor. Holds degrees in commerce and law alongside diplomas in labour practice and taxation practice, and a postgraduate certification in Cyber Law.",
      phones: [
        { display: "+91 98259 60202", tel: "+919825960202" },
        { display: "+91 88493 27201", tel: "+918849327201" }
      ],
      email: null
    },
    viren: {
      name: "Viren R. Gianchandani",
      initials: "VG",
      degrees: "B.Tech., LL.M.",
      role: "Advocate",
      bio: "Advocate with an engineering degree (B.Tech.) and a Master's in Law (LL.M.), bringing a technical grounding to matters that turn on digital evidence and IT systems.",
      phones: [{ display: "+91 87330 41797", tel: "+918733041797" }],
      email: "virengi25@gmail.com"
    },
    meet: {
      name: "Meet R. Gianchandani",
      initials: "MG",
      degrees: "Corporate Matters",
      role: "Associate",
      bio: "Handles corporate matters for the firm's business clients.",
      phones: [{ display: "+91 84888 93302", tel: "+918488893302" }],
      email: null
    }
  };

  var PHONE_ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z"/></svg>';
  var MAIL_ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16v16H4Z"/><path d="m22 6-10 7L2 6"/></svg>';

  var overlay = document.getElementById("advocate-modal");
  if (!overlay) return;

  var closeBtn = document.getElementById("advocate-modal-close");
  var elAvatar = document.getElementById("advocate-modal-avatar");
  var elDegrees = document.getElementById("advocate-modal-degrees");
  var elName = document.getElementById("advocate-modal-name");
  var elRole = document.getElementById("advocate-modal-role");
  var elBio = document.getElementById("advocate-modal-bio");
  var elContact = document.getElementById("advocate-modal-contact");

  var lastFocused = null;

  function openModal(key) {
    var d = DATA[key];
    if (!d) return;
    lastFocused = document.activeElement;

    elAvatar.textContent = d.initials;
    elDegrees.textContent = d.degrees;
    elName.textContent = d.name;
    elRole.textContent = d.role;
    elBio.textContent = d.bio;

    var html = "";
    d.phones.forEach(function (p) {
      html += '<a class="link-line" href="tel:' + p.tel + '">' + PHONE_ICON + p.display + "</a>";
    });
    if (d.email) {
      html += '<a class="link-line" href="mailto:' + d.email + '">' + MAIL_ICON + d.email + "</a>";
    }
    elContact.innerHTML = html;

    overlay.hidden = false;
    document.body.classList.add("modal-locked");
    closeBtn.focus();
  }

  function closeModal() {
    overlay.hidden = true;
    document.body.classList.remove("modal-locked");
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  document.querySelectorAll(".advocate-card[data-advocate]").forEach(function (card) {
    card.addEventListener("click", function () {
      openModal(card.getAttribute("data-advocate"));
    });
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openModal(card.getAttribute("data-advocate"));
      }
    });
  });

  closeBtn.addEventListener("click", closeModal);
  overlay.addEventListener("click", function (e) {
    if (e.target === overlay) closeModal();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !overlay.hidden) closeModal();
  });
})();
