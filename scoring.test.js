const test = require("node:test");
const assert = require("node:assert");
const { score } = require("./scoring.js");

const H_PLUS = { name: "IIT Bombay", status: "H+", verdict: "yes" };
const base = {
  origin: "india", qualification: "degree", anabin: H_PLUS, occupation: { none: true },
  recognitionDE: "none", experience: "2in5", age: 28, german: "none", english: "B2",
  priorStay: "no", partner: "no", funds: "yes"
};
const p = (o) => score(Object.assign({}, base, o));
const req = (r, k) => r.requirements.find((x) => x.key === k);

test("studied in Germany -> fast track", () => {
  assert.equal(p({ origin: "germany" }).status, "eligible-fast");
});

test("full recognition in Germany -> fast track", () => {
  assert.equal(p({ recognitionDE: "full" }).status, "eligible-fast");
});

test("fast track but no funds -> not-yet with fix", () => {
  const r = p({ origin: "germany", funds: "no" });
  assert.equal(r.status, "not-yet");
  assert.equal(r.plan.steps[0].kind, "fix");
});

test("typical B.Com, 2y exp, IELTS B2 -> 4 pts, close, plan = German B1 -> 6", () => {
  const r = p({});
  assert.equal(r.points, 4);
  assert.equal(r.status, "close");
  assert.equal(r.plan.steps.length, 1);
  assert.match(r.plan.steps[0].text, /German B1/);
  assert.equal(r.plan.to, 6);
  assert.ok(r.plan.reaches);
});

test("software developer is on the shortage list (+1)", () => {
  const r = p({ occupation: { code: "2512", title: "Software developers", strength: "strong" } });
  assert.equal(r.points, 5);
  assert.match(r.plan.steps[0].text, /German A2/);
});

test("possible occupation match -> point plus counsellor flag", () => {
  const r = p({ occupation: { code: "2511", title: "Systems analysts", strength: "possible" } });
  assert.equal(r.points, 5);
  assert.ok(r.flags.some((f) => /shortage list/.test(f)));
});

test("occupation not answered -> incomplete", () => {
  const r = p({ occupation: undefined });
  assert.equal(r.status, "incomplete");
});

test("sponsor declaration meets funds", () => {
  const r = p({ funds: "sponsor" });
  assert.equal(req(r, "funds").state, "met");
});

test("vocational route adds Digital Statement to-do", () => {
  const r = p({ qualification: "vocational", anabin: undefined, vocRecognised: "yes" });
  assert.ok(r.plan.steps.some((s) => /Digital Statement/.test(s.text)));
});

test("not found on anabin -> ZAB Statement of Comparability suggested", () => {
  const r = p({ anabin: { notFound: true } });
  assert.ok(r.flags.some((f) => /Statement of Comparability/.test(f)));
});

test("partial recognition obtained -> +4, eligible, no plan steps", () => {
  const r = p({ recognitionDE: "partial" });
  assert.equal(r.points, 8);
  assert.equal(r.status, "eligible");
  assert.equal(r.plan.steps.length, 0);
});

test("big gap -> plan leads with recognition then German", () => {
  const r = p({ age: 45, experience: "none" }); // 0 points
  assert.equal(r.status, "short");
  assert.match(r.plan.steps[0].text, /recognition/);
  assert.match(r.plan.steps[1].text, /German B1/);
  assert.equal(r.plan.to, 6);
});

test("no qualification -> not-yet, fix first", () => {
  const r = p({ qualification: "none" });
  assert.equal(r.status, "not-yet");
  assert.equal(r.plan.steps[0].kind, "fix");
});

test("anabin H- -> not eligible with this degree", () => {
  const r = p({ anabin: { name: "X Univ", status: "H-", verdict: "no" } });
  assert.equal(r.status, "not-yet");
  assert.equal(req(r, "qualification").state, "missing");
});

test("anabin H+/- -> verify flag, status still scored", () => {
  const r = p({ anabin: { name: "Pillai Univ", status: "H+/-", verdict: "unsure" }, recognitionDE: "partial" });
  assert.equal(req(r, "qualification").state, "verify");
  assert.equal(r.status, "eligible");
  assert.ok(r.flags.length);
});

test("university not found on anabin -> verify", () => {
  const r = p({ anabin: { notFound: true } });
  assert.equal(req(r, "qualification").state, "verify");
});

test("no English test, no German -> language blocker covered by German step", () => {
  const r = p({ english: "none" });
  assert.equal(r.status, "not-yet");
  assert.equal(req(r, "language").state, "missing");
  assert.ok(r.plan.steps.every((s) => s.kind === "points"));
  assert.match(r.plan.steps[0].text, /also meets the language/);
});

test("funds help -> arrange, not a blocker, todo step last", () => {
  const r = p({ funds: "help" });
  assert.equal(req(r, "funds").state, "arrange");
  assert.equal(r.status, "close");
  assert.equal(r.plan.steps[r.plan.steps.length - 1].kind, "todo");
});

test("language missing -> IELTS offered as alternative", () => {
  const r = p({ english: "none" });
  assert.match(r.plan.other[0].text, /IELTS score of 5.5/);
});

test("funds no -> not-yet", () => {
  assert.equal(p({ funds: "no" }).status, "not-yet");
});

test("age bands: 34 -> 2, 35 -> 1, 40 -> 1, 41 -> 0", () => {
  const ageRow = (age) => p({ age }).breakdown.find((b) => b.label === "Age").pts;
  assert.deepEqual([ageRow(34), ageRow(35), ageRow(40), ageRow(41)], [2, 1, 1, 0]);
});

test("vocational unsure -> verify", () => {
  const r = p({ qualification: "vocational", anabin: undefined, vocRecognised: "unsure" });
  assert.equal(req(r, "qualification").state, "verify");
});

test("missing answers -> incomplete, no plan", () => {
  const r = score({ origin: "india", qualification: "degree", anabin: H_PLUS });
  assert.equal(r.status, "incomplete");
  assert.equal(r.plan, null);
});

test("38yo, 5y exp, German B2, IELTS 7 -> 8 eligible", () => {
  const r = p({ age: 38, experience: "5in7", german: "B2", english: "C1" });
  assert.equal(r.points, 8);
  assert.equal(r.status, "eligible");
});
