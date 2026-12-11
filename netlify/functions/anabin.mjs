/*
 * Netlify Function: live anabin lookup for the Opportunity Card checker.
 * anabin's API only answers its own website, so the calculator calls this
 * function (same site), and this function queries anabin server-side —
 * one normal search per lookup, the same request anabin's own search page makes.
 *
 * GET /.netlify/functions/anabin?q=<college or university name>&country=Indien
 * -> { query, searched, expandedFrom, results: [{ name, abbreviation, type, status, verdict, score, best }] }
 */
const ANABIN = "https://anabin.kmk.org/api/public/institution";

// Common Indian abbreviations/nicknames -> words anabin's search can find.
// anabin doesn't match abbreviations like "VTU" on its own (checked 11 Dec 2026).
export const ALIASES = {
  "vtu": "Visvesvaraya Technological University",
  "du": "University of Delhi",
  "delhi university": "University of Delhi",
  "jnu": "Jawaharlal Nehru University",
  "jntu": "Jawaharlal Nehru Technological University",
  "jntuh": "Jawaharlal Nehru Technological University Hyderabad",
  "jntuk": "Jawaharlal Nehru Technological University Kakinada",
  "jntua": "Jawaharlal Nehru Technological University Anantapur",
  "aktu": "Abdul Kalam Technical University",
  "uptu": "Abdul Kalam Technical University",
  "ktu": "Abdul Kalam Technological University",
  "rgpv": "Rajiv Gandhi Proudyogiki Vishwavidyalaya",
  "sppu": "Savitribai Phule Pune University",
  "pune university": "Savitribai Phule Pune University",
  "gtu": "Gujarat Technological University",
  "ipu": "Guru Gobind Singh Indraprastha University",
  "ggsipu": "Guru Gobind Singh Indraprastha University",
  "bhu": "Banaras Hindu University",
  "amu": "Aligarh Muslim University",
  "mu": "University of Mumbai",
  "mumbai university": "University of Mumbai",
  "calcutta university": "University of Calcutta",
  "madras university": "University of Madras",
  "makaut": "Maulana Abul Kalam Azad University of Technology",
  "bput": "Biju Patnaik University of Technology",
  "rtu": "Rajasthan Technical University",
  "ptu": "Punjab Technical University",
  "ikgptu": "Punjab Technical University",
  "csvtu": "Chhattisgarh Swami Vivekanand Technical University",
  "vit": "Vellore Institute of Technology",
  "srm": "SRM Institute of Science and Technology",
  "mahe": "Manipal Academy of Higher Education",
  "manipal": "Manipal Academy of Higher Education",
  "bits": "Birla Institute of Technology and Science",
  "bits pilani": "Birla Institute of Technology and Science"
};

const GENERIC = new Set(["university", "univ", "of", "the", "and", "institute", "institution", "college", "deemed", "to", "be", "india", "indian", "school", "academy", "national", "state", "technology", "technological", "technical", "science", "sciences", "engineering", "management", "studies", "research", "higher", "education", "for", "in", "at"]);

export function norm(s) {
  return String(s || "").toLowerCase()
    .replace(/&/g, " and ")
    .replace(/\buniv\.?\b/g, "university")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ").trim();
}
const toks = (s) => norm(s).split(" ").filter(Boolean);
const w = (t) => (GENERIC.has(t) ? 0.3 : 1);

export function expand(q) {
  const n = norm(q);
  return ALIASES[n] ? { searched: ALIASES[n], expandedFrom: q } : { searched: q, expandedFrom: null };
}

/* 0..~2 similarity between what the learner typed and an anabin institution */
export function similarity(query, inst) {
  const qt = toks(query);
  if (!qt.length) return 0;
  const names = [inst.name, inst.abbreviation, ...(inst.altNames || [])].filter(Boolean);
  let best = 0;
  for (const nm of names) {
    const nt = toks(nm);
    const set = new Set(nt);
    const qw = qt.reduce((s, t) => s + w(t), 0);
    const hit = qt.reduce((s, t) => s + (set.has(t) ? w(t) : 0), 0);
    const extra = nt.filter((t) => !GENERIC.has(t) && !qt.includes(t)).length;
    let sc = hit / qw - Math.min(0.45, extra * 0.15);
    if (norm(nm) === norm(query)) sc += 1;
    if (sc > best) best = sc;
  }
  return Math.round(best * 100) / 100;
}

export function normaliseStatus(s) {
  const t = String(s || "").replace(/\s+/g, "");
  if (t === "H+") return { status: "H+", verdict: "yes" };
  if (t === "H+/-" || t === "H±") return { status: "H+/-", verdict: "unsure" };
  if (t === "H-") return { status: "H-", verdict: "no" };
  return { status: s ? String(s).trim() : "Unknown", verdict: "unsure" };
}

export function mapResults(list, country) {
  return (Array.isArray(list) ? list : [])
    .filter((x) => x && !x.hidden)
    .filter((x) => !country || country === "all" || (x.country && x.country.nameShort === country))
    .map((x) => {
      const type = x.institutionType || {};
      const st = normaliseStatus(type.status && type.status.nameShort);
      const alt = [].concat(x.alternativeNames || [], x.aliasNames || [], x.outdatedNames || [])
        .map((a) => (typeof a === "string" ? a : a && (a.name || a.nameShort)))
        .filter(Boolean)
        .slice(0, 5);
      return {
        name: String(x.nameShort || "").trim(),
        abbreviation: x.abbreviation || "",
        type: type.nameShort || "",
        status: st.status,
        verdict: st.verdict,
        country: x.country ? x.country.nameShort : "",
        altNames: alt
      };
    });
}

export function rank(results, query) {
  const scored = results.map((r) => ({ ...r, score: similarity(query, r) }));
  scored.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  const top = scored.slice(0, 8);
  if (top[0] && top[0].score >= 0.9 && (!top[1] || top[0].score - top[1].score >= 0.2)) top[0].best = true;
  return top;
}

function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...extra }
  });
}

async function searchAnabin(term, signal) {
  const params = new URLSearchParams({
    sort: JSON.stringify({ nameShort: 1 }),
    limit: "50",
    offset: "0",
    search: term,
    reference: "true"
  });
  const r = await fetch(ANABIN + "?" + params.toString(), {
    signal,
    headers: { accept: "application/json", "user-agent": "upGrad-OC-eligibility-checker/1.1" }
  });
  if (!r.ok) throw new Error("anabin returned " + r.status);
  return r.json();
}

export default async (req) => {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").trim();
  const country = (url.searchParams.get("country") || "Indien").trim();
  if (q.length < 2 || q.length > 100) return json({ error: "Enter 2 to 100 characters." }, 400);

  const { searched, expandedFrom } = expand(q);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 9000);
  try {
    let results = mapResults(await searchAnabin(searched, ctrl.signal), country);
    let retried = false;
    // Nothing found: retry once with only the distinctive words
    // (e.g. "XYZ College of Engineering, Pune" -> "xyz pune")
    if (!results.length) {
      const core = toks(searched).filter((t) => !GENERIC.has(t)).join(" ");
      if (core && core !== norm(searched)) {
        results = mapResults(await searchAnabin(core, ctrl.signal), country);
        retried = true;
      }
    }
    return json(
      { query: q, searched, expandedFrom, retried, country, results: rank(results, searched), source: "anabin.kmk.org" },
      200,
      { "cache-control": "public, max-age=86400" } // cache a day: light on anabin
    );
  } catch (e) {
    return json({ error: e.name === "AbortError" ? "anabin timed out" : "anabin unreachable" }, 502);
  } finally {
    clearTimeout(timer);
  }
};
