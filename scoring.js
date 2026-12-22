/*
 * Pure scoring for the Opportunity Card checker: answers -> verdict + improvement plan.
 * Every input is something the learner knows (where they studied, scores, age...).
 * The checker works out recognition, eligibility and what to do next.
 *
 * answers = {
 *   origin: "india" | "other" | "germany",
 *   qualification: "degree" | "vocational" | "none",
 *   anabin: { name, status, verdict: "yes"|"unsure"|"no" } | { notFound: true },   // degrees
 *   vocRecognised: "yes" | "no" | "unsure",                                         // vocational
 *   occupation: { code, title, strength: "strong"|"possible" } | { none: true },     // official shortage list
 *   recognitionDE: "none" | "applied" | "partial" | "full",
 *   experience: "none" | "2in5" | "5in7",
 *   age: number,
 *   german: "none"|"A1"|"A2"|"B1"|"B2"|"C1",
 *   english: "none" | "below" | "B2" | "C1",
 *   priorStay: "yes"|"no", partner: "yes"|"no",
 *   funds: "yes" (blocked account) | "sponsor" (declaration of commitment) | "help" | "no"
 * }
 */
(function (root) {
  var RULES = (typeof module !== "undefined" && module.exports)
    ? require("./rules.js")
    : root.OC_RULES;

  var CEFR = ["none", "A1", "A2", "B1", "B2", "C1", "C2"];
  function lvl(x) { var i = CEFR.indexOf(x); return i < 0 ? -1 : i; }
  function has(v) { return v !== undefined && v !== null && v !== ""; }
  function eur(n) { return "€" + Math.round(n).toLocaleString("en-IN"); }

  function agePoints(age, R) {
    if (!has(age) || isNaN(age)) return 0;
    for (var i = 0; i < R.points.age.length; i++) {
      if (Number(age) <= R.points.age[i].maxAge) return R.points.age[i].pts;
    }
    return 0;
  }

  function isFastTrack(a) { return a.origin === "germany" || a.recognitionDE === "full"; }

  // ---------- Basic requirements ----------
  function qualReq(a) {
    var r = { key: "qualification", label: "Degree or 2+ year vocational training, recognised in home country" };
    if (!a.qualification) { r.state = "pending"; return r; }
    if (a.qualification === "none") {
      r.state = "missing";
      r.fix = "A university degree or at least 2 years of state-recognised vocational training is required. Without one, the learner can't apply.";
      return r;
    }
    if (a.qualification === "degree") {
      var x = a.anabin;
      if (!x) { r.state = "pending"; r.note = "Search the university on anabin."; return r; }
      if (x.notFound) {
        r.state = "verify"; r.note = "Not found on anabin.";
        r.fix = "anabin lists universities, not affiliated colleges: search the university the college is affiliated to. If it still isn't listed, a ZAB Statement of Comparability (Zeugnisbewertung) can serve as proof for the visa.";
        return r;
      }
      if (x.verdict === "yes") { r.state = "met"; r.note = "anabin: " + x.name + " is " + x.status + "."; return r; }
      if (x.verdict === "unsure") {
        r.state = "verify"; r.note = "anabin: " + x.name + " is " + x.status + ".";
        r.fix = "anabin lists " + x.name + " as " + x.status + ", so only some of its degrees count. Check the learner's degree on anabin, or get a ZAB Statement of Comparability (Zeugnisbewertung), which the visa application also accepts.";
        return r;
      }
      r.state = "missing"; r.note = "anabin: " + x.name + " is " + x.status + " (not recognised).";
      r.fix = "This degree can't be used because " + x.name + " isn't recognised on anabin. Check whether the learner has another qualification from a recognised institution.";
      return r;
    }
    // vocational
    if (!a.vocRecognised) { r.state = "pending"; return r; }
    if (a.vocRecognised === "yes") { r.state = "met"; return r; }
    if (a.vocRecognised === "unsure") {
      r.state = "verify";
      r.fix = "Confirm the course lasted 2+ years and came from a government-recognised institute or board (e.g. government ITI or state polytechnic board).";
      return r;
    }
    r.state = "missing";
    r.fix = "Vocational training must last at least 2 years and be state-recognised. This course doesn't qualify.";
    return r;
  }

  function langReq(a, R) {
    var r = { key: "language", label: "German A1 or English B2" };
    var gOk = lvl(a.german) >= lvl(R.basic.germanMin);
    var eOk = a.english === "B2" || a.english === "C1";
    if (gOk || eOk) { r.state = "met"; return r; }
    if (!a.german || !a.english) { r.state = "pending"; return r; }
    r.state = "missing";
    r.fix = "Get a German A1 certificate (Goethe, telc or ÖSD) or an English score at B2 (IELTS 5.5–6.5 or higher). Either one meets the language requirement.";
    return r;
  }

  function fundsReq(a, R) {
    var m = R.funds.monthlyEUR, yr = m * 12;
    var amt = eur(m) + "/month, about " + eur(yr) + " for a year (" + R.funds.year + " amount)";
    var r = { key: "funds", label: "Proof of funds (blocked account or sponsor)", note: amt };
    if (!a.funds) r.state = "pending";
    else if (a.funds === "yes") r.state = "met";
    else if (a.funds === "sponsor") { r.state = "met"; r.note = "Sponsor's declaration of commitment (Verpflichtungserkl\u00E4rung)."; }
    else if (a.funds === "help") { r.state = "arrange"; r.note = "Needs help arranging: " + amt; }
    else { r.state = "missing"; r.fix = "Proof of funds is mandatory: a blocked account of " + amt + ", or a declaration of commitment from a sponsor."; }
    return r;
  }

  // ---------- Improvement plan ----------
  var GERMAN_FOR_POINTS = { 1: "A2", 2: "B1", 3: "B2" };

  function buildPlan(a, R, res) {
    var P = R.points, steps = [];
    var deficit = Math.max(0, R.minPoints - res.points);
    var need = deficit;
    var gp = P.german[a.german] || 0;
    var germanRoom = P.german.B2 - gp;
    var englishRoom = a.english === "C1" ? 0 : P.englishC1;
    var canRecognise = a.recognitionDE !== "partial" && a.recognitionDE !== "full";
    var usedGerman = false, usedEnglish = false, usedRecognition = false;

    if (need > 0) {
      // Recognition is the big lever: use it when language alone can't close a gap of 3+
      if (canRecognise && (need >= 3 || need > germanRoom + englishRoom)) {
        steps.push({ kind: "points", area: "recognition", gain: P.partialRecognition, text: a.recognitionDE === "applied"
          ? "Wait for the pending recognition result. Partial recognition adds +" + P.partialRecognition + "."
          : "Apply for recognition of the qualification in Germany (Anerkennung). Partial recognition adds +" + P.partialRecognition + ". Allow a few months." });
        need -= P.partialRecognition; usedRecognition = true;
      }
      if (need > 0 && germanRoom > 0) {
        var k = Math.min(need, germanRoom);
        var lang = res.requirements.filter(function (r) { return r.key === "language"; })[0];
        steps.push({ kind: "points", area: "german", gain: k, text: "Get a German " + GERMAN_FOR_POINTS[gp + k] + " certificate" +
          (lang && lang.state === "missing" ? " (this also meets the language requirement)" : "") + "." });
        need -= k; usedGerman = true;
      }
      if (need > 0 && englishRoom > 0) {
        steps.push({ kind: "points", area: "english", gain: englishRoom, text: "Score IELTS 7.0+ (English C1)." });
        need -= englishRoom; usedEnglish = true;
      }
    }

    // Must-fix basic requirements go first (skip language if a German step already covers it)
    var fixes = [];
    res.requirements.forEach(function (r) {
      if (r.state !== "missing") return;
      if (r.key === "language" && usedGerman) return;
      fixes.push({ kind: "fix", area: r.key, gain: 0, text: r.fix });
    });

    var todos = todoSteps(res, a);
    var gained = steps.reduce(function (s, x) { return s + x.gain; }, 0);

    // Other ways to add points, not already in the plan
    var other = [];
    if (!usedEnglish && englishRoom > 0) other.push({ area: "english", gain: englishRoom, text: "Score IELTS 7.0+ (English C1)." });
    var gLeft = germanRoom - (usedGerman ? Math.min(deficit, germanRoom) : 0);
    if (gLeft > 0 && !usedGerman) other.push({ area: "german", gain: 1, text: "Each German level from A2 to B2 adds +1." });
    if (!usedRecognition && canRecognise) other.push({ area: "recognition", gain: P.partialRecognition, text: "Partial recognition of the qualification in Germany adds +" + P.partialRecognition + "." });
    if (a.partner !== "yes") other.push({ area: "partner", gain: P.partner, text: "A spouse/partner who also qualifies and applies together adds +" + P.partner + "." });

    var langMissing = res.requirements.some(function (r) { return r.key === "language" && r.state === "missing"; });
    if (langMissing && usedGerman) other.unshift({ area: "english", gain: 0, text: "Instead of German: an IELTS score of 5.5+ (English B2) also meets the language requirement." });

    return {
      steps: fixes.concat(steps, todos),
      from: res.points,
      to: res.points + gained,
      reaches: res.points + gained >= R.minPoints,
      other: other
    };
  }

  function todoSteps(res, a) {
    var out = res.requirements.filter(function (r) { return r.state === "arrange"; }).map(function (r) {
      return { kind: "todo", area: "funds", gain: 0, text: "Set up the blocked account before applying: " + r.note.replace(/^Needs help arranging: /, "") + "." };
    });
    if (a && a.qualification === "vocational" && a.origin !== "germany" && a.recognitionDE !== "full" && a.vocRecognised !== "no") {
      out.push({ kind: "todo", area: "vocational", gain: 0, text: "For the visa: get a positive Digital Statement on Professional Qualification (Digitale Auskunft zur Berufsqualifikation)." });
    }
    return out;
  }

  // ---------- Main ----------
  function score(a, R) {
    R = R || RULES;
    a = a || {};
    var P = R.points;
    var res = { route: "points", status: "incomplete", points: 0, breakdown: [], requirements: [], plan: null, flags: [] };

    if (isFastTrack(a)) {
      res.route = "fast-track";
      res.requirements.push({ key: "qualification", state: "met",
        label: a.origin === "germany" ? "German degree or vocational qualification" : "Qualification fully recognised in Germany" });
      var f0 = fundsReq(a, R);
      res.requirements.push(f0);
      if (f0.state === "missing") {
        res.status = "not-yet";
        res.plan = { steps: [{ kind: "fix", area: "funds", gain: 0, text: f0.fix }], from: 0, to: 0, reaches: true, other: [] };
      } else if (f0.state === "pending") res.status = "incomplete";
      else {
        res.status = "eligible-fast";
        res.plan = { steps: todoSteps(res, a), from: 0, to: 0, reaches: true, other: [] };
      }
      return res;
    }

    var q = qualReq(a), l = langReq(a, R), f = fundsReq(a, R);
    res.requirements = [q, l, f];
    res.requirements.forEach(function (r) { if (r.state === "verify" && r.fix) res.flags.push(r.fix); });

    function add(label, pts, max) { res.breakdown.push({ label: label, pts: pts, max: max }); res.points += pts; }

    add("Partial recognition in Germany", a.recognitionDE === "partial" ? P.partialRecognition : 0, P.partialRecognition);

    var occ = a.occupation;
    var onList = !!(occ && occ.code);
    add("Shortage occupation" + (onList ? " (" + occ.code + ")" : ""), onList ? P.shortageOccupation : 0, P.shortageOccupation);
    if (onList && occ.strength === "possible") {
      res.flags.push("Confirm the learner's qualification fits \u201c" + occ.title + "\u201d (ISCO " + occ.code + ") on the official shortage list.");
    }

    add("Work experience", P.experience[a.experience] || 0, P.experience["5in7"]);
    add("German language", P.german[a.german] || 0, P.german.B2);
    add("English C1", a.english === "C1" ? P.englishC1 : 0, P.englishC1);
    add("Age", agePoints(a.age, R), P.age[0].pts);
    add("Previous stay in Germany", a.priorStay === "yes" ? P.priorStay : 0, P.priorStay);
    add("Partner applying too", a.partner === "yes" ? P.partner : 0, P.partner);

    if (a.recognitionDE === "applied") res.flags.push("Recognition result pending: partial adds +" + P.partialRecognition + ", full means no points are needed.");
    if (has(a.age) && Number(a.age) < 18) res.flags.push("Learner is under 18. Check age requirements with the visa team.");

    // Status
    var blocked = res.requirements.some(function (r) { return r.state === "missing"; });
    var core = ["origin", "qualification", "recognitionDE", "experience", "age", "german", "english", "funds"];
    if (a.qualification && a.qualification !== "none") core.push("occupation");
    var pending = core.some(function (k) { return !has(a[k]); }) ||
      res.requirements.some(function (r) { return r.state === "pending"; });

    if (blocked) res.status = "not-yet";
    else if (pending) res.status = "incomplete";
    else if (res.points >= R.minPoints) res.status = "eligible";
    else if (res.points >= R.minPoints - 2) res.status = "close";
    else res.status = "short";

    if (res.status !== "incomplete") res.plan = buildPlan(a, R, res);
    return res;
  }

  var api = { score: score, CEFR: CEFR, isFastTrack: isFastTrack };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.OC_SCORING = api;
})(this);
