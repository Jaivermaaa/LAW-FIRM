// ============================================================
// Limitation Period Calculator
// Reference figures (general, common-case statutory periods):
//  - Limitation Act, 1963: Art. 54, 65, 113, 116, 136
//  - Negotiable Instruments Act, 1881: S.138 / S.142
//  - Consumer Protection Act, 2019: S.69
//  - BNSS 2023, S.514 (renumbered from CrPC 1973 S.468, in force
//    from 1 July 2024)
// This is general reference only — see the disclaimer on the page.
// ============================================================

(function () {
  var CATEGORIES = {
    civil_suit: {
      label: "Civil suit — Limitation Act, 1963",
      dateLabel: null, // set per subtype
      subtypes: {
        money_debt: {
          label: "Money due under a contract or on a debt",
          dateLabel: "Date the amount became due",
          years: 3,
          cite: "Art. 113, Limitation Act, 1963 — general provision: 3 years from when the right to sue accrues"
        },
        possession: {
          label: "Recovery of possession of immovable property (on title)",
          dateLabel: "Date possession became adverse",
          years: 12,
          cite: "Art. 65, Limitation Act, 1963"
        },
        specific_performance: {
          label: "Specific performance of a contract",
          dateLabel: "Date fixed for performance (or date of refusal, if none was fixed)",
          years: 3,
          cite: "Art. 54, Limitation Act, 1963"
        },
        movable_property: {
          label: "Recovery of movable property wrongfully taken",
          dateLabel: "Date the property was taken",
          years: 3,
          cite: "Art. 113, Limitation Act, 1963 — general provision"
        },
        execution_decree: {
          label: "Execution of a civil decree",
          dateLabel: "Date the decree became enforceable",
          years: 12,
          cite: "Art. 136, Limitation Act, 1963"
        }
      }
    },
    consumer_complaint: {
      label: "Consumer complaint — Consumer Protection Act, 2019",
      subtypes: {
        default: {
          label: "Deficiency in goods or services",
          dateLabel: "Date the cause of action arose (e.g. date of purchase or deficiency)",
          years: 2,
          cite: "S. 69, Consumer Protection Act, 2019"
        }
      }
    },
    criminal_cognizance: {
      label: "Criminal complaint (cognizance) — BNSS 2023, S.514",
      subtypes: {
        fine_only: {
          label: "Offence punishable with fine only",
          dateLabel: "Date the offence was committed",
          months: 6,
          cite: "S. 514(2)(a), BNSS 2023 (formerly S.468(2)(a), CrPC 1973)"
        },
        upto_1yr: {
          label: "Offence punishable with imprisonment up to 1 year",
          dateLabel: "Date the offence was committed",
          years: 1,
          cite: "S. 514(2)(b), BNSS 2023 (formerly S.468(2)(b), CrPC 1973)"
        },
        one_to_3yr: {
          label: "Offence punishable with imprisonment of 1 to 3 years",
          dateLabel: "Date the offence was committed",
          years: 3,
          cite: "S. 514(2)(c), BNSS 2023 (formerly S.468(2)(c), CrPC 1973)"
        },
        over_3yr: {
          label: "Offence punishable with imprisonment of more than 3 years",
          dateLabel: "Date the offence was committed",
          noLimit: true,
          cite: "S. 514(1), BNSS 2023 — no limitation period applies to offences in this band (formerly S.468, CrPC 1973)"
        }
      }
    },
    civil_appeal: {
      label: "Civil appeal — Limitation Act, 1963, Art. 116",
      subtypes: {
        to_high_court: {
          label: "Appeal to the High Court from a decree or order",
          dateLabel: "Date of the decree or order appealed against",
          days: 90,
          cite: "Art. 116, Limitation Act, 1963"
        },
        to_other_court: {
          label: "Appeal to a court other than the High Court",
          dateLabel: "Date of the decree or order appealed against",
          days: 30,
          cite: "Art. 116, Limitation Act, 1963"
        }
      }
    },
    cheque_dishonour: {
      label: "Cheque dishonour — Negotiable Instruments Act, 1881, S.138",
      custom: "cheque"
    }
  };

  function addTime(date, years, months, days) {
    var d = new Date(date.getTime());
    if (years) d.setFullYear(d.getFullYear() + years);
    if (months) d.setMonth(d.getMonth() + months);
    if (days) d.setDate(d.getDate() + days);
    return d;
  }

  function formatDate(d) {
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  }

  function daysBetween(a, b) {
    return Math.round((b.getTime() - a.getTime()) / 86400000);
  }

  var categorySelect = document.getElementById("calc-category");
  var fieldsWrap = document.getElementById("calc-fields");
  var form = document.getElementById("calc-form");
  var resultBox = document.getElementById("calc-result");

  if (!categorySelect) return;

  function renderFields() {
    var catKey = categorySelect.value;
    var cat = CATEGORIES[catKey];
    resultBox.classList.remove("show");

    if (cat.custom === "cheque") {
      fieldsWrap.innerHTML =
        '<div class="field">' +
          '<label for="cheque-return-date">Date the cheque was returned unpaid (bank\u2019s return memo date)</label>' +
          '<input type="date" id="cheque-return-date" required>' +
          '<div class="hint">Statutory notice to the drawer must be sent within 30 days of this date.</div>' +
        '</div>' +
        '<div class="field">' +
          '<label for="cheque-notice-date">Date the notice was served on / deemed received by the drawer (optional)</label>' +
          '<input type="date" id="cheque-notice-date">' +
          '<div class="hint">Fill this in once the notice has gone out, to see the payment window and complaint deadline.</div>' +
        '</div>';
      return;
    }

    var subtypeOptions = Object.keys(cat.subtypes).map(function (key) {
      return '<option value="' + key + '">' + cat.subtypes[key].label + "</option>";
    }).join("");

    var firstSubtype = cat.subtypes[Object.keys(cat.subtypes)[0]];

    fieldsWrap.innerHTML =
      '<div class="field">' +
        '<label for="calc-subtype">Type of matter</label>' +
        '<select id="calc-subtype">' + subtypeOptions + "</select>" +
      "</div>" +
      '<div class="field">' +
        '<label for="calc-base-date" id="calc-base-date-label">' + firstSubtype.dateLabel + "</label>" +
        '<input type="date" id="calc-base-date" required>' +
      "</div>";

    var subtypeSelect = document.getElementById("calc-subtype");
    var baseDateLabel = document.getElementById("calc-base-date-label");
    subtypeSelect.addEventListener("change", function () {
      baseDateLabel.textContent = cat.subtypes[subtypeSelect.value].dateLabel;
    });
  }

  categorySelect.addEventListener("change", renderFields);
  renderFields();

  function renderStandardResult(deadline, ruleText, citeText, noLimit) {
    resultBox.classList.add("show");
    if (noLimit) {
      resultBox.innerHTML =
        '<div class="result-label">Result</div>' +
        '<div class="result-date" style="font-size:1.25rem;">No limitation period applies</div>' +
        '<div class="result-rule">' + ruleText + ' <span class="cite">(' + citeText + ")</span></div>";
      return;
    }
    var today = new Date();
    today.setHours(0,0,0,0);
    var diff = daysBetween(today, deadline);
    var daysHtml = diff >= 0
      ? '<div class="result-days future">' + diff + " day" + (diff === 1 ? "" : "s") + " remaining</div>"
      : '<div class="result-days past">Deadline passed \u2014 ' + Math.abs(diff) + " day" + (Math.abs(diff) === 1 ? "" : "s") + " ago</div>";

    resultBox.innerHTML =
      '<div class="result-label">Deadline</div>' +
      '<div class="result-date">' + formatDate(deadline) + "</div>" +
      daysHtml +
      '<div class="result-rule">' + ruleText + ' <span class="cite">(' + citeText + ")</span></div>";
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var catKey = categorySelect.value;
    var cat = CATEGORIES[catKey];

    if (cat.custom === "cheque") {
      var returnDateVal = document.getElementById("cheque-return-date").value;
      if (!returnDateVal) return;
      var returnDate = new Date(returnDateVal + "T00:00:00");
      var noticeDeadline = addTime(returnDate, 0, 0, 30);

      var noticeDateVal = document.getElementById("cheque-notice-date").value;
      var html = '<div class="result-label">Result</div>';
      html += '<div class="result-date" style="font-size:1.3rem;">Send notice by ' + formatDate(noticeDeadline) + "</div>";
      html += '<div class="result-rule">Notice of demand must be issued to the drawer within 30 days of learning the cheque was dishonoured. <span class="cite">(S. 138, proviso (b), NI Act, 1881)</span></div>';

      if (noticeDateVal) {
        var noticeDate = new Date(noticeDateVal + "T00:00:00");
        var paymentWindowEnd = addTime(noticeDate, 0, 0, 15);
        var causeOfAction = addTime(paymentWindowEnd, 0, 0, 1);
        var complaintDeadline = addTime(causeOfAction, 0, 1, 0);
        html += '<div class="result-rule" style="border-top:none;padding-top:0;">Payment window ends <strong>' + formatDate(paymentWindowEnd) + '</strong> (15 days from notice). If unpaid, file the complaint by <strong>' + formatDate(complaintDeadline) + '</strong>. <span class="cite">(S. 142(b), NI Act, 1881 \u2014 one month from when the cause of action arises)</span></div>';
      }

      resultBox.classList.add("show");
      resultBox.innerHTML = html;
      return;
    }

    var subtypeSelect = document.getElementById("calc-subtype");
    var sub = cat.subtypes[subtypeSelect.value];
    var baseDateVal = document.getElementById("calc-base-date").value;
    if (!baseDateVal) return;
    var baseDate = new Date(baseDateVal + "T00:00:00");

    if (sub.noLimit) {
      renderStandardResult(null, sub.dateLabel + " noted \u2014 this offence band has no cognizance deadline.", sub.cite, true);
      return;
    }

    var deadline = addTime(baseDate, sub.years || 0, sub.months || 0, sub.days || 0);
    renderStandardResult(deadline, sub.label + ".", sub.cite, false);
  });
})();
