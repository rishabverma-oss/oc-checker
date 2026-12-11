const test = require("node:test");
const assert = require("node:assert");
const { match, OCCUPATIONS } = require("./occupations.js");

const top = (s) => (match(s)[0] || {}).code;

test("official list size and codes are 4-digit ISCO", () => {
  assert.ok(OCCUPATIONS.length >= 70);
  OCCUPATIONS.forEach((o) => assert.match(o.code, /^\d{4}$/));
});

test("common Indian job titles map to the right ISCO code", () => {
  const cases = {
    "Senior Software Engineer": "2512",
    "SDE 2 at Amazon": "2512",
    "Java developer": "2512",
    "Frontend developer": "2513",
    "QA Engineer": "2519",
    "Mechanical design engineer": "2144",
    "Civil site engineer": "2142",
    "Staff nurse": "2221",
    "MBBS doctor": "2211",
    "Pharmacist": "2262",
    "Physiotherapist": "2264",
    "Data scientist": "2120",
    "Network engineer": "2523",
    "Cyber security analyst": "2529",
    "UI/UX designer": "2166",
    "Electrical engineer": "2151",
    "Embedded engineer": "2152",
    "Assistant professor": "2310",
    "Bank branch manager": "1346",
    "Architect": "2161"
  };
  for (const [input, code] of Object.entries(cases)) assert.equal(top(input), code, input);
});

test("occupations not on the list find no strong match", () => {
  for (const s of ["Chartered accountant", "Sales executive", "HR recruiter", "Electrician", "Plumber", "Hotel receptionist", "Lawyer"]) {
    const m = match(s);
    assert.ok(m.length === 0 || m[0].score < 1.5, s + " -> " + JSON.stringify(m[0]));
  }
});

test("empty input returns nothing", () => {
  assert.deepEqual(match(""), []);
  assert.deepEqual(match("the of and"), []);
});
