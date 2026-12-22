/*
 * upGrad Germany Opportunity Card Visa Services: how upGrad helps, shown in the result panel and the PDF report.
 * Source of truth: the offer letter "OL_Germany Opportunity Card" (4 Dec 2026), "Services" list.
 * Only describe services listed there. Don't add anything the offer letter doesn't cover.
 *
 * `help` is keyed by the plan step's area (set in scoring.js):
 *   recognition, german, english, funds, qualification, language, vocational, partner
 * An area with no entry shows no "How upGrad helps" line (e.g. recognition, English, partner: not covered).
 * Edit the text here only; no other file needs to change.
 */
(function (root) {
  var PROGRAM = {
    name: "What your upGrad program covers",

    intro: "The upGrad Germany Opportunity Card Visa Services take you from today's profile to a visa-ready application.",

    help: {
      german: "German classes for A1 and A2 are included in your program. A2 is the first level that earns points (+1). The certification exam isn't included, and levels above A2 are beyond the classes.",
      language: "German classes for A1 and A2 are included in your program. A certified A1 meets the language requirement (the certification exam isn't included).",
      qualification: "Your detailed profile evaluation and eligibility assessment checks your qualification before you apply.",
      funds: "Proof of funds assessment, German blocked account (Sperrkonto) creation guidance and statutory health insurance guidance are included. You arrange the funds and pay the account fees.",
      vocational: "Visa document readiness guidance: we help you get every document ready for the visa file."
    },

    // The "Services" list in the offer letter: [service, note].
    services: [
      ["Detailed profile evaluation and eligibility assessment", ""],
      ["Proof of funds assessment", "funds to be arranged by you"],
      ["German blocked account (Sperrkonto) creation guidance", "related fees paid by you"],
      ["Visa SOP guidance and creation", ""],
      ["Visa document readiness and visa application guidance", ""],
      ["Visa mock interview preparation", "up to 3 mock interviews, if applicable"],
      ["German classes A1 and A2", "certification not included"],
      ["Statutory health insurance guidance", ""],
      ["Advanced Certificate Program in Applied AI in Business", ""]
    ],

    reapply: "If your visa is refused, upGrad helps you reapply once (visa and application fees are paid by you).",

    cta: "Get a free Opportunity Card assessment. Call toll-free 1800-210-2030.",
    disclaimer: "upGrad's assessment and guidance are for facilitation only and are not legal advice or a guarantee of a visa. The German Mission makes the final decision."
  };

  if (typeof module !== "undefined" && module.exports) module.exports = PROGRAM;
  else root.OC_PROGRAM = PROGRAM;
})(this);
