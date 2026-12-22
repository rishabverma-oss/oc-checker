(function () {
  var R = window.OC_RULES, S = window.OC_SCORING, OCC = window.OC_OCCUPATIONS, PG = window.OC_PROGRAM;
  var form = document.getElementById("form");
  var yearlyFunds = "€" + Math.round(R.funds.monthlyEUR * 12).toLocaleString("en-IN");

  var YN = [["yes", "Yes"], ["no", "No"]];

  function notGermany(a) { return a.origin !== "germany"; }
  function fast(a) { return S.isFastTrack(a); }

  // Every question asks something the learner knows. The checker works out the rest.
  var SECTIONS = [
    { title: "Education", items: [
      { key: "origin", label: "Where did the learner complete their highest qualification?",
        opts: [["india", "India"], ["other", "Another country"], ["germany", "Germany"]] },
      { key: "qualification", label: "What is the highest qualification?",
        hint: "Vocational = a diploma, ITI or similar course of at least 2 years.",
        opts: [["degree", "University degree (Bachelor's or higher)"], ["vocational", "Vocational training / diploma"], ["none", "Neither (12th pass or below)"]],
        showIf: notGermany },
      { key: "anabin", type: "anabin", label: "Which college or university did the learner study at?",
        hint: "We look it up live on anabin, the German government's database of recognised institutions. If the learner studied at an affiliated college, we'll ask for its university.",
        showIf: function (a) { return notGermany(a) && a.qualification === "degree"; } },
      { key: "vocRecognised", label: "Did the course last at least 2 years, at a government-recognised institute or board?",
        hint: "For example a government ITI or a state polytechnic board.",
        opts: [["yes", "Yes"], ["no", "No"], ["unsure", "Don't know"]],
        showIf: function (a) { return notGermany(a) && a.qualification === "vocational"; } },
      { key: "occupation", type: "occupation", label: "What is the learner's job or occupation?",
        hint: "Type the job title. We match it against Germany's official list of shortage occupations (" + OCC.SOURCE.edition + " edition). The point counts when the qualification is in a listed occupation.",
        showIf: function (a) { return notGermany(a) && a.qualification && a.qualification !== "none"; } }
    ]},
    { title: "Recognition in Germany", hideIf: function (a) { return !notGermany(a); }, items: [
      { key: "recognitionDE", label: "Has the learner applied to get the qualification recognised in Germany (Anerkennung)?",
        hint: "Most learners haven't yet, and that's fine. Recognition can add points, or skip the points test entirely.",
        opts: [["none", "Not applied"], ["applied", "Applied, waiting for result"], ["partial", "Got partial recognition"], ["full", "Got full recognition"]] }
    ]},
    { title: "Experience and age", hideIf: fast, items: [
      { key: "experience", label: "Work experience in the same field as the qualification",
        opts: [["none", "Less than 2 years"], ["2in5", "2+ years in the last 5"], ["5in7", "5+ years in the last 7"]] },
      { key: "age", label: "Age", type: "number" }
    ]},
    { title: "Languages", hideIf: fast, items: [
      { key: "german", label: "German: highest certificate",
        hint: "Only certified levels count (Goethe, telc, ÖSD). Learning now? Pick the last level passed.",
        opts: [["none", "None"], ["A1", "A1"], ["A2", "A2"], ["B1", "B1"], ["B2", "B2"], ["C1", "C1 or higher"]] },
      { key: "english", label: "English: test score",
        hint: "IELTS shown; PTE, TOEFL or Cambridge equivalents also work.",
        opts: [["none", "No test taken"], ["below", "IELTS below 5.5"], ["B2", "IELTS 5.5 – 6.5"], ["C1", "IELTS 7+ or native speaker"]] }
    ]},
    { title: "Germany links", hideIf: fast, items: [
      { key: "priorStay", label: "Has the learner lived in Germany for 6+ months in the last 5 years (not as a tourist)?", opts: YN },
      { key: "partner", label: "Is there a spouse/partner who also qualifies and will apply together?", opts: YN }
    ]},
    { title: "Funds", items: [
      { key: "funds", label: "How will the learner show funds for the visa?",
        hint: "Official " + R.funds.year + " amount: \u20AC" + R.funds.monthlyEUR.toLocaleString("en-IN") + " per month in a blocked account (about " + yearlyFunds + " for a year), or a sponsor's declaration of commitment.",
        opts: [["yes", "Blocked account (about " + yearlyFunds + ")"], ["sponsor", "Sponsor's declaration of commitment"], ["help", "Needs help arranging it"], ["no", "Not possible right now"]] }
    ]}
  ];

  var answers = {};

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function has(k) { var v = answers[k]; return v !== undefined && v !== null && v !== ""; }
  function eachQ(fn) { SECTIONS.forEach(function (sec) { sec.items.forEach(function (q) { fn(q, sec); }); }); }

  // ---------- Render ----------
  function render() {
    form.innerHTML = "";
    SECTIONS.forEach(function (sec, si) {
      var el = document.createElement("section");
      el.className = "sec";
      el.dataset.sec = si;
      el.innerHTML = '<h2><span class="num"></span>' + sec.title + "</h2>";
      sec.items.forEach(function (q) {
        var qd = document.createElement("div");
        qd.className = "q";
        qd.dataset.key = q.key;
        var id = "q_" + q.key;
        var html = '<div class="q-label" id="' + id + '_l">' + q.label + "</div>";
        if (q.hint) html += '<div class="q-hint">' + q.hint + "</div>";
        if (q.type === "number") {
          html += '<div class="age-row"><input type="number" inputmode="numeric" min="16" max="70" id="' + id + '" aria-labelledby="' + id + '_l" placeholder="e.g. 29"><span class="q-hint" style="margin:0">years</span></div>';
        } else if (q.type === "anabin") {
          html += anabinBoxHtml();
        } else if (q.type === "occupation") {
          html += occBoxHtml();
        } else {
          html += '<div class="opts" role="radiogroup" aria-labelledby="' + id + '_l">';
          q.opts.forEach(function (o) {
            html += '<label class="opt"><input type="radio" name="' + q.key + '" value="' + o[0] + '"><span>' + o[1] + "</span></label>";
          });
          html += "</div>";
        }
        qd.innerHTML = html;
        el.appendChild(qd);
      });
      form.appendChild(el);
    });
    form.addEventListener("change", onInput);
    form.addEventListener("input", onInput);
  }

  function onInput(e) {
    var t = e.target;
    if (t.dataset && t.dataset.skip) return;
    if (t.type === "radio") answers[t.name] = t.value;
    else if (t.type === "number") { var v = t.value.trim(); answers.age = v === "" ? null : Number(v); }
    else return;
    update();
  }

  // ---------- Visibility + progress ----------
  function clearAnswer(key) {
    delete answers[key];
    var el = form.querySelector('.q[data-key="' + key + '"]');
    if (el) el.querySelectorAll("input").forEach(function (i) { if (i.type === "radio") i.checked = false; else if (!i.dataset.skip) i.value = ""; });
    if (key === "anabin") resetAnabinUI();
    if (key === "occupation") resetOccUI();
  }

  function applyVisibility() {
    var num = 0;
    SECTIONS.forEach(function (sec, si) {
      var secEl = form.querySelector('.sec[data-sec="' + si + '"]');
      var hideSec = sec.hideIf && sec.hideIf(answers);
      secEl.classList.toggle("hidden", !!hideSec);
      if (!hideSec) { num++; secEl.querySelector(".num").textContent = num; }
      sec.items.forEach(function (q) {
        if (!q.showIf) return;
        var show = q.showIf(answers);
        form.querySelector('.q[data-key="' + q.key + '"]').classList.toggle("hidden", !show);
        if (!show && has(q.key)) clearAnswer(q.key);
      });
    });
  }

  function visibleKeys() {
    var keys = [];
    SECTIONS.forEach(function (sec) {
      if (sec.hideIf && sec.hideIf(answers)) return;
      sec.items.forEach(function (q) { if (!q.showIf || q.showIf(answers)) keys.push(q.key); });
    });
    return keys;
  }

  // ---------- anabin live lookup ----------
  var ANABIN_ENDPOINT = window.OC_ANABIN_ENDPOINT || "/.netlify/functions/anabin";
  var ANABIN_SITE = "https://anabin.kmk.org/db/institutionen";
  var STATUS_LABEL = { yes: "Recognised", unsure: "Partly recognised", no: "Not recognised" };
  var OFFLINE = location.protocol === "file:";
  var lastResults = [];
  var DEFAULT_MSG = "Type the college or university name and click Check.";
  var COLLEGE_RE = /\b(college|institute|school|academy|polytechnic|campus)\b/i;

  function anabinBoxHtml() {
    var body = OFFLINE
      ? '<div class="anabin-msg" style="margin:0 0 8px">Live lookup works on the hosted version. <a href="' + ANABIN_SITE + '" target="_blank" rel="noopener">Look the university up on anabin</a>, then pick its status:</div>' +
        '<div class="opts">' +
        '<button type="button" class="btn" data-manual="yes">H+ (recognised)</button>' +
        '<button type="button" class="btn" data-manual="unsure">H+/- (partly)</button>' +
        '<button type="button" class="btn" data-manual="no">H- (not recognised)</button>' +
        '<button type="button" class="btn" data-manual="notfound">Not listed</button></div>'
      : '<div class="anabin-row"><input type="search" id="anabinQ" data-skip="1" placeholder="e.g. University of Mumbai, VTU, PSG College of Technology" aria-label="College or university name" autocomplete="off">' +
        '<button class="btn btn-primary" type="button" id="anabinGo">Check</button></div>' +
        '<div class="anabin-msg" id="anabinMsg">' + DEFAULT_MSG + "</div>" +
        '<ul class="anabin-list" id="anabinList"></ul>';
    return '<div class="anabin" id="anabinBox">' + body + '<div id="anabinPicked"></div></div>';
  }

  function setMsg(html) { var m = document.getElementById("anabinMsg"); if (m) m.innerHTML = html; }
  function collegeHint(q) {
    return COLLEGE_RE.test(q) ? "<br><b>Looks like a college.</b> anabin lists the university that awards the degree. Search the university this college is affiliated to." : "";
  }
  function notFoundLink() { return ' <button type="button" class="linkbtn" style="margin:0" id="anabinNF">Can’t find it</button>'; }

  function runAnabin() {
    var inp = document.getElementById("anabinQ"), list = document.getElementById("anabinList");
    var q = inp.value.trim();
    if (q.length < 3) { setMsg("Type at least 3 letters of the university name."); return; }
    list.innerHTML = "";
    setMsg("Checking anabin…");
    var btn = document.getElementById("anabinGo"); btn.disabled = true;
    var country = answers.origin === "india" ? "Indien" : "all";
    fetch(ANABIN_ENDPOINT + "?country=" + country + "&q=" + encodeURIComponent(q))
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || r.status); return j; }); })
      .then(function (j) {
        lastResults = j.results || [];
        var exp = j.expandedFrom ? "Searched anabin for \u201c" + esc(j.searched) + "\u201d. " : "";
        if (!lastResults.length) {
          setMsg(exp + "No match on anabin for \u201c" + esc(q) + "\u201d." + (collegeHint(q) || " Try a shorter or older name of the university.") + notFoundLink());
          return;
        }
        var best = lastResults[0].best;
        setMsg(exp + (best ? "Best match first. Confirm it's the learner's university:" : "No exact match. Pick the learner's university if it's listed:" + collegeHint(q)) + notFoundLink());
        list.innerHTML = lastResults.map(function (x, i) {
          return '<li><button type="button" data-i="' + i + '"><span class="nm"><b>' + esc(x.name) + (x.abbreviation ? " (" + esc(x.abbreviation) + ")" : "") + (x.best ? ' <span class="tag">Best match</span>' : "") + "</b><small>" + esc(x.type) + (country === "all" && x.country ? " \u00b7 " + esc(x.country) : "") + "</small></span>" +
            '<span class="hs ' + x.verdict + '">' + esc(x.status) + "</span></button></li>";
        }).join("");
      })
      .catch(function () {
        setMsg("Couldn't reach anabin right now. <a href=\"" + ANABIN_SITE + "\" target=\"_blank\" rel=\"noopener\">Check on anabin</a> directly." + notFoundLink());
      })
      .then(function () { btn.disabled = false; });
  }

  function setAnabin(val) {
    answers.anabin = val;
    var l = document.getElementById("anabinList"); if (l) l.innerHTML = "";
    setMsg("");
    showPicked();
    update();
  }

  function showPicked() {
    var el = document.getElementById("anabinPicked"); if (!el) return;
    var x = answers.anabin;
    var row = document.querySelector("#anabinBox .anabin-row");
    if (row) row.classList.toggle("hidden", !!x);
    if (!x) { el.innerHTML = ""; return; }
    var cls = x.notFound ? "unsure" : x.verdict;
    var badge = x.notFound ? "?" : esc(x.status);
    var txt = x.notFound ? "<b>Not found on anabin</b> · counsellor to check" : "<b>" + esc(x.name) + "</b> · " + STATUS_LABEL[x.verdict] + " on anabin";
    el.innerHTML = '<div class="anabin-picked ' + cls + '"><span class="hs ' + cls + '">' + badge + "</span><span>" + txt + "</span>" +
      '<button type="button" class="linkbtn" id="anabinClear">Change</button></div>';
  }

  function resetAnabinUI() {
    lastResults = [];
    var l = document.getElementById("anabinList"); if (l) l.innerHTML = "";
    var q = document.getElementById("anabinQ"); if (q) q.value = "";
    setMsg(DEFAULT_MSG);
    delete answers.anabin;
    showPicked();
  }

  form.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.id === "anabinGo") runAnabin();
    else if (b.id === "anabinNF") setAnabin({ notFound: true });
    else if (b.id === "anabinClear") { delete answers.anabin; showPicked(); setMsg(DEFAULT_MSG); update(); var q = document.getElementById("anabinQ"); if (q) q.focus(); }
    else if (b.dataset.manual) {
      var v = b.dataset.manual;
      setAnabin(v === "notfound" ? { notFound: true } : { name: "University (checked manually)", status: { yes: "H+", unsure: "H+/-", no: "H-" }[v], verdict: v });
    }
    else if (b.dataset.i !== undefined && b.closest("#anabinList")) {
      var x = lastResults[Number(b.dataset.i)];
      if (x) setAnabin({ name: x.name, status: x.status, type: x.type, verdict: x.verdict });
    }
  });
  form.addEventListener("keydown", function (e) {
    if (e.target.id === "anabinQ" && e.key === "Enter") { e.preventDefault(); runAnabin(); }
  });

  // ---------- Occupation lookup (official shortage list, works offline) ----------
  var occResults = [];
  var OCC_HINT = "Start typing. Matches from the official list appear below.";
  function occBoxHtml() {
    return '<div class="anabin" id="occBox"><div class="anabin-row" id="occRow"><input type="search" id="occQ" data-skip="1" placeholder="e.g. Software engineer, Staff nurse, Civil site engineer" aria-label="Job title" autocomplete="off"></div>' +
      '<div class="anabin-msg" id="occMsg">' + OCC_HINT + '</div>' +
      '<ul class="anabin-list" id="occList"></ul><div id="occPicked"></div></div>';
  }
  function occMsg(html) { var m = document.getElementById("occMsg"); if (m) m.innerHTML = html; }
  function occNone() { return ' <button type="button" class="linkbtn" style="margin:0" id="occNone">Not on the list</button>'; }
  function runOcc() {
    var q = document.getElementById("occQ").value.trim(), list = document.getElementById("occList");
    if (q.length < 2) { list.innerHTML = ""; occMsg(OCC_HINT); return; }
    occResults = OCC.match(q, 5);
    if (!occResults.length) {
      list.innerHTML = "";
      occMsg("“" + esc(q) + "” isn't on Germany's official shortage list (common for accounting, sales, HR, hospitality and skilled trades). Try other wording, or confirm:" + occNone());
      return;
    }
    occMsg("On the official shortage list. Pick the one that fits the learner's qualification:" + occNone());
    list.innerHTML = occResults.map(function (x, i) {
      return '<li><button type="button" data-occ="' + i + '"><span class="nm"><b>' + esc(x.title) + "</b><small>ISCO " + x.code + (x.via && x.via !== "similar words" ? " · matched “" + esc(x.via) + "”" : "") + "</small></span>" +
        '<span class="hs ' + (x.strength === "strong" ? "yes" : "unsure") + '">' + (x.strength === "strong" ? "Match" : "Possible") + "</span></button></li>";
    }).join("");
  }
  function showOccPicked() {
    var el = document.getElementById("occPicked"); if (!el) return;
    var x = answers.occupation, row = document.getElementById("occRow");
    if (row) row.classList.toggle("hidden", !!x);
    if (!x) { el.innerHTML = ""; return; }
    var txt = x.none ? "<b>Not on the shortage list</b> · no point" : "<b>" + esc(x.title) + "</b> · ISCO " + x.code + " · on the shortage list";
    var cls = x.none ? "no" : x.strength === "strong" ? "yes" : "unsure";
    el.innerHTML = '<div class="anabin-picked ' + cls + '"><span class="hs ' + cls + '">' + (x.none ? "0" : "+" + R.points.shortageOccupation) + "</span><span>" + txt + "</span>" +
      '<button type="button" class="linkbtn" id="occClear">Change</button></div>';
  }
  function setOcc(v) { answers.occupation = v; document.getElementById("occList").innerHTML = ""; occMsg(""); showOccPicked(); update(); }
  function resetOccUI() {
    occResults = []; delete answers.occupation;
    var q = document.getElementById("occQ"); if (q) q.value = "";
    var l = document.getElementById("occList"); if (l) l.innerHTML = "";
    occMsg(OCC_HINT);
    showOccPicked();
  }
  form.addEventListener("input", function (e) { if (e.target.id === "occQ") runOcc(); });
  form.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.occ !== undefined) { var x = occResults[Number(b.dataset.occ)]; if (x) setOcc({ code: x.code, title: x.title, strength: x.strength }); }
    else if (b.id === "occNone") setOcc({ none: true });
    else if (b.id === "occClear") { delete answers.occupation; showOccPicked(); runOcc(); update(); var q = document.getElementById("occQ"); if (q) q.focus(); }
  });

  // ---------- Panel ----------
  var STATUS = {
    "eligible-fast": { chip: "ok", chipTxt: "Eligible · fast track", head: function (n) { return n ? n + " is likely eligible" : "Likely eligible"; }, sub: function () { return "German or fully recognised qualification, so no points are needed."; } },
    "eligible": { chip: "ok", chipTxt: "Eligible", head: function (n) { return n ? n + " is likely eligible" : "Likely eligible"; }, sub: function (r) { return r.points + " points. " + R.minPoints + " are needed."; } },
    "close": { chip: "warn", chipTxt: "Almost there", head: function (n, r) { var d = R.minPoints - r.points; return (n ? n + " is " : "") + d + " point" + (d > 1 ? "s" : "") + " away"; }, sub: function (r) { return r.points + " of " + R.minPoints + " points. Follow the plan below."; } },
    "short": { chip: "bad", chipTxt: "Not yet", head: function (n) { return n ? n + " isn't eligible yet" : "Not eligible yet"; }, sub: function (r) { return r.points + " of " + R.minPoints + " points. Follow the plan below."; } },
    "not-yet": { chip: "bad", chipTxt: "Not yet", head: function (n) { return n ? n + " isn't eligible yet" : "Not eligible yet"; }, sub: function () { return "A basic requirement is missing. See the plan below."; } },
    "incomplete": { chip: "neutral", chipTxt: "In progress", head: function () { return "Let's check eligibility"; }, sub: function () { return "Answer the questions on the left."; } }
  };
  var ICON = { met: "✓", missing: "✕", verify: "!", arrange: "!", pending: "•" };

  var last = null;
  function update() {
    applyVisibility();
    var res = S.score(answers, R);
    last = res;
    var name = document.getElementById("learner").value.trim().split(" ")[0];

    // progress
    var keys = visibleKeys(), done = keys.filter(has).length;
    var pct = keys.length ? Math.round(done / keys.length * 100) : 0;
    document.getElementById("progTxt").textContent = done + " of " + keys.length + " answered";
    document.getElementById("progPct").textContent = pct + "%";
    document.getElementById("progBar").style.width = pct + "%";

    // ring
    var C = 326.73, bar = document.getElementById("ringBar");
    var isFast = res.route === "fast-track";
    var frac = isFast ? 1 : Math.min(res.points / R.minPoints, 1);
    bar.style.strokeDashoffset = C * (1 - frac);
    bar.style.stroke = (res.status === "eligible" || res.status === "eligible-fast") ? "var(--ok)" : "var(--brand)";
    document.getElementById("ringNum").textContent = isFast ? "✓" : res.points;
    document.getElementById("ringSub").textContent = isFast ? "fast track" : "of " + R.minPoints + " points";

    // headline
    var st = STATUS[res.status];
    var chip = document.getElementById("chip");
    chip.className = "chip " + st.chip;
    chip.textContent = st.chipTxt;
    document.getElementById("headline").textContent = st.head(name, res);
    document.getElementById("subline").textContent = st.sub(res);

    // plan
    var plan = res.plan;
    var showPlan = plan && plan.steps.length > 0;
    document.getElementById("planWrap").classList.toggle("hidden", !showPlan);
    if (showPlan) {
      var hasFix = plan.steps.some(function (s) { return s.kind === "fix"; });
      var hasPts = plan.steps.some(function (s) { return s.kind === "points"; });
      document.getElementById("planTitle").textContent = (hasFix || res.status === "not-yet") ? "Plan to become eligible" : hasPts ? "Plan to reach " + R.minPoints + " points" : "Next steps";
      var proj = "";
      if (!isFast && plan.to > plan.from) proj = "Following these steps: <b>" + plan.from + " → " + plan.to + " points</b>" + (plan.reaches ? "" : " (still short, see other ways below)");
      document.getElementById("planProj").innerHTML = proj;
      document.getElementById("plan").innerHTML = plan.steps.map(function (s) {
        return '<li class="' + s.kind + '"><span class="txt">' + esc(s.text) + helpHtml(s.area) + '</span><span class="g">' + (s.kind === "fix" ? "Required" : s.kind === "todo" ? "To do" : "+" + s.gain) + "</span></li>";
      }).join("");
    }

    // requirements
    document.getElementById("reqs").innerHTML = res.requirements.map(function (r) {
      return '<div class="req"><span class="ico ' + r.state + '">' + ICON[r.state] + "</span><div>" + esc(r.label) + (r.note ? "<small>" + esc(r.note) + "</small>" : "") + "</div></div>";
    }).join("");

    // flags
    document.getElementById("flagsWrap").classList.toggle("hidden", !res.flags.length);
    document.getElementById("flags").innerHTML = res.flags.map(function (f) { return "<li><b>!</b><span>" + esc(f) + "</span></li>"; }).join("");

    // other ways (only when not yet at 6)
    var other = plan && !isFast && res.status !== "eligible" ? plan.other : [];
    document.getElementById("otherWrap").classList.toggle("hidden", !other.length);
    document.getElementById("other").innerHTML = other.map(function (t) { return "<li><b>" + (t.gain ? "+" + t.gain : "\u2192") + "</b><span>" + esc(t.text) + helpHtml(t.area) + "</span></li>"; }).join("");

    // breakdown
    document.getElementById("bdWrap").classList.toggle("hidden", isFast);
    if (!isFast) {
      var rows = res.breakdown.map(function (b) {
        return '<tr class="' + (b.pts ? "" : "zero") + '"><td>' + esc(b.label) + "</td><td>" + (b.pts ? "+" + b.pts : "0") + " / " + b.max + "</td></tr>";
      }).join("");
      document.getElementById("bd").innerHTML = rows + '<tr class="total"><td>Total</td><td>' + res.points + " pts</td></tr>";
    }

    renderPrint();
  }

  // ---------- Summary / print ----------
  function answerText(q) {
    var v = answers[q.key];
    if (q.type === "number") return v + " years";
    if (q.type === "anabin") return v.notFound ? "Not found on anabin" : v.name + " (" + v.status + ")";
    if (q.type === "occupation") return v.none ? "Not on the shortage list" : v.title + " (ISCO " + v.code + ", on shortage list)";
    var o = (q.opts || []).filter(function (x) { return x[0] === v; })[0];
    return o ? o[1] : v;
  }
  function answeredList() {
    var out = [], vis = visibleKeys();
    eachQ(function (q) { if (vis.indexOf(q.key) >= 0 && has(q.key)) out.push({ q: q.label, a: answerText(q) }); });
    return out;
  }

  function summaryText() {
    var res = last, L = [];
    var learner = document.getElementById("learner").value.trim();
    var couns = document.getElementById("counsellor").value.trim();
    var st = STATUS[res.status];
    var d = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    L.push("Germany Opportunity Card - Eligibility check (upGrad)");
    L.push("Learner: " + (learner || "-") + " | Counsellor: " + (couns || "-") + " | " + d);
    L.push("Result: " + st.chipTxt.toUpperCase() + (res.route === "fast-track" ? "" : " - " + res.points + "/" + R.minPoints + " points"));
    if (res.plan && res.plan.steps.length) {
      L.push(""); L.push("Plan" + (res.plan.to > res.plan.from ? " (" + res.plan.from + " -> " + res.plan.to + " points)" : "") + ":");
      res.plan.steps.forEach(function (s, i) { L.push((i + 1) + ". " + (s.kind === "fix" ? "[Required] " : s.kind === "todo" ? "[To do] " : "[+" + s.gain + "] ") + s.text); });
    }
    L.push(""); L.push("Basic requirements:");
    res.requirements.forEach(function (r) { L.push("- [" + r.state + "] " + r.label + (r.note ? " (" + r.note + ")" : "")); });
    if (res.flags.length) { L.push(""); L.push("Counsellor to check:"); res.flags.forEach(function (f) { L.push("- " + f); }); }
    if (res.route !== "fast-track") {
      L.push(""); L.push("Points:");
      res.breakdown.forEach(function (b) { if (b.pts) L.push("- " + b.label + ": +" + b.pts); });
    }
    L.push(""); L.push("Answers:");
    answeredList().forEach(function (x) { L.push("- " + x.q + ": " + x.a); });
    return L.join("\n");
  }

  function renderPrint() {
    var learner = esc(document.getElementById("learner").value.trim() || "Learner");
    var couns = esc(document.getElementById("counsellor").value.trim());
    var d = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
    document.getElementById("printHead").innerHTML = "<div style='font-size:13px;color:#4A5263'>Prepared for <b>" + learner + "</b>" + (couns ? " by " + couns : "") + " on " + d + "</div>";
    var rows = answeredList().map(function (x) { return "<tr><td>" + esc(x.q) + "</td><td>" + esc(x.a) + "</td></tr>"; }).join("");
    document.getElementById("printAnswers").innerHTML = rows ? "<h3>Answers</h3><table class='bd'>" + rows + "</table>" : "";
    renderProgram();
  }

  // ---------- Report: how the upGrad program helps ----------
  // Text lives in program.js. Shown in the result panel and the PDF, under each plan step and at the end.
  function helpHtml(area) {
    var h = PG && PG.help && PG.help[area];
    return h ? '<span class="help"><b>How upGrad helps:</b> ' + esc(h) + "</span>" : "";
  }
  function renderProgram() {
    var el = document.getElementById("printProgram");
    if (!PG || !last || last.status === "incomplete") { el.innerHTML = ""; return; }
    el.innerHTML = '<div class="prog"><h3>' + esc(PG.name) + "</h3><p>" + esc(PG.intro) + "</p>" +
      '<ul class="prog-list">' + PG.services.map(function (x) { return "<li>" + esc(x[0]) + (x[1] ? " <small>(" + esc(x[1]) + ")</small>" : "") + "</li>"; }).join("") + "</ul>" +
      "<p>" + esc(PG.reapply) + "</p>" +
      '<p class="cta">' + esc(PG.cta) + "</p>" +
      '<p class="disc">' + esc(PG.disclaimer) + "</p></div>";
  }

  // ---------- Actions ----------
  function toast(msg) {
    var t = document.getElementById("toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove("show"); }, 1800);
  }
  function copy(text) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); toast("Summary copied"); } catch (e) { toast("Couldn't copy. Select and copy manually."); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { toast("Summary copied"); }, fallback);
    else fallback();
  }
  function reset() {
    answers = {};
    form.querySelectorAll("input").forEach(function (i) { if (i.type === "radio") i.checked = false; else i.value = ""; });
    document.getElementById("learner").value = "";
    resetAnabinUI();
    resetOccUI();
    update();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.getElementById("copyBtn").addEventListener("click", function () { copy(summaryText()); });
  document.getElementById("printBtn").addEventListener("click", function () { window.print(); });
  document.getElementById("resetTop").addEventListener("click", reset);
  document.getElementById("learner").addEventListener("input", update);
  document.getElementById("counsellor").addEventListener("input", update);

  var badge = document.getElementById("rulesBadge");
  if (R.lastVerified) { badge.className = "verified-badge"; badge.textContent = "Rules checked on " + R.lastVerified; }
  else { badge.className = "verify-badge"; badge.textContent = "Rules not yet verified"; }

  render();
  update();
})();
