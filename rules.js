/*
 * Germany Opportunity Card (Chancenkarte) rules.
 * EVERY number and list here must be checked against the official source before use,
 * then set `lastVerified` to the date you checked.
 * Source: https://www.make-it-in-germany.com/en/visa-residence/types/job-search-opportunity-card
 */
(function (root) {
  var RULES = {
    // Points, thresholds and funds checked against the official page on 11 Dec 2026.
    // Interpretation to confirm: age 40 counted in the "35 to 40" band.
    lastVerified: "2026-12-11",
    source: "make-it-in-germany.com",
    minPoints: 6,

    // Proof of funds: blocked account amount per month. Changes every year.
    // "minimum of €1,091 net per month, amount applicable in 2026" (make-it-in-germany.com)
    // Alternative accepted: a declaration of commitment (Verpflichtungserklärung) from a sponsor.
    funds: { monthlyEUR: 1091, year: 2026, verified: true },

    // Basic requirements for the points route
    basic: { germanMin: "A1", englishMin: "B2" },

    points: {
      partialRecognition: 4,
      shortageOccupation: 1,
      experience: { "5in7": 3, "2in5": 2 },
      german: { A2: 1, B1: 2, B2: 3, C1: 3, C2: 3 },
      englishC1: 1,
      age: [
        { maxAge: 34, pts: 2 }, // under 35
        { maxAge: 40, pts: 1 }  // 35 to 40
      ],
      priorStay: 1,
      partner: 1
    },

  };

  if (typeof module !== "undefined" && module.exports) module.exports = RULES;
  else root.OC_RULES = RULES;
})(this);
