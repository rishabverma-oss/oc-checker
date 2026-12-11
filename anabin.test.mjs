import test from "node:test";
import assert from "node:assert";
import handler, { mapResults, normaliseStatus, rank, expand, similarity } from "./anabin.mjs";

// Shapes as returned by anabin's public API (checked in Chrome, 11 Dec 2026)
const inst = (name, status, type = "State University", country = "Indien", extra = {}) =>
  ({ nameShort: name, country: { nameShort: country }, institutionType: { nameShort: type, status: { nameShort: status } }, ...extra });

const sample = [
  inst(" S P Jain School of Global Management", "H +/-", "Institute of Higher Education", "Australien"),
  inst("HSNC University Mumbai", "H+"),
  inst("National Institute of Fashion Technology", "H+", "Institution, staatlich anerkannt"),
  inst("University of Mumbai", "H+"),
  inst("The Pillai University, Navi Mumbai", "H +/-", "Status ungeklärt"),
  inst("Fake Inst", "H-", "x"),
  inst("Hidden One", "H+", "x", "Indien", { hidden: true })
];

test("status normalisation", () => {
  assert.deepEqual(normaliseStatus("H+"), { status: "H+", verdict: "yes" });
  assert.deepEqual(normaliseStatus("H +/-"), { status: "H+/-", verdict: "unsure" });
  assert.deepEqual(normaliseStatus("H -"), { status: "H-", verdict: "no" });
  assert.equal(normaliseStatus(null).verdict, "unsure");
});

test("filters to country and drops hidden", () => {
  const r = mapResults(sample, "Indien");
  assert.equal(r.length, 5);
  assert.ok(!r.some((x) => x.name === "Hidden One"));
});

test("ranking puts the exact university first and marks it best", () => {
  const r = rank(mapResults(sample, "Indien"), "University of Mumbai");
  assert.equal(r[0].name, "University of Mumbai");
  assert.ok(r[0].best);
});

test("Delhi University ranks University of Delhi above Delhi Technological University", () => {
  const list = mapResults([inst("Delhi Technological University", "H+"), inst("Delhi Sports University", "H+"), inst("University of Delhi", "H+")], "Indien");
  const { searched } = expand("Delhi University");
  assert.equal(rank(list, searched)[0].name, "University of Delhi");
});

test("abbreviations expand", () => {
  assert.equal(expand("VTU").searched, "Visvesvaraya Technological University");
  assert.equal(expand("sppu").searched, "Savitribai Phule Pune University");
  assert.equal(expand("Anna University").expandedFrom, null);
});

test("similarity penalises extra distinctive words", () => {
  const a = similarity("Anna University", { name: "Anna University" });
  const b = similarity("Anna University", { name: "Annamalai University" });
  assert.ok(a > b);
});

test("handler rejects too-short queries", async () => {
  const res = await handler(new Request("https://x.test/.netlify/functions/anabin?q=a"));
  assert.equal(res.status, 400);
});

test("handler expands, ranks and returns", async () => {
  const orig = globalThis.fetch;
  const seen = [];
  globalThis.fetch = async (u) => { seen.push(new URL(u).searchParams.get("search")); return new Response(JSON.stringify([inst("Visvesvaraya Technological University", "H+")]), { status: 200 }); };
  const res = await handler(new Request("https://x.test/.netlify/functions/anabin?q=VTU"));
  globalThis.fetch = orig;
  const body = await res.json();
  assert.equal(seen[0], "Visvesvaraya Technological University");
  assert.equal(body.expandedFrom, "VTU");
  assert.equal(body.results[0].name, "Visvesvaraya Technological University");
  assert.ok(body.results[0].best);
});

test("handler retries with distinctive words when nothing found", async () => {
  const orig = globalThis.fetch;
  const seen = [];
  globalThis.fetch = async (u) => {
    const s = new URL(u).searchParams.get("search"); seen.push(s);
    return new Response(JSON.stringify(seen.length === 1 ? [] : [inst("Shivaji University", "H+")]), { status: 200 });
  };
  const res = await handler(new Request("https://x.test/.netlify/functions/anabin?q=" + encodeURIComponent("Shivaji College of Engineering")));
  globalThis.fetch = orig;
  const body = await res.json();
  assert.equal(seen.length, 2);
  assert.equal(seen[1], "shivaji");
  assert.ok(body.retried);
});

test("handler reports anabin failure as 502", async () => {
  const orig = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error("down"); };
  const res = await handler(new Request("https://x.test/.netlify/functions/anabin?q=Mumbai"));
  globalThis.fetch = orig;
  assert.equal(res.status, 502);
});
