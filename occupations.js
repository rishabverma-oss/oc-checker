/*
 * Official list of shortage occupations for the Opportunity Card point.
 * Source: "List of shortage occupations according to Section 18g (1) (2) (1) of the Residence Act (AufenthG)",
 * make-it-in-germany.com, file 2024_Mangelberufe_EN.pdf (ISCO-08 codes). Read in full on 11 Dec 2026.
 * Linked from the Opportunity Card page as THE list for the shortage-occupation point.
 *
 * `title` and `code` are copied from the official list. `kw` are common Indian job titles
 * added by upGrad to help matching; they are NOT part of the official list.
 * Re-check the PDF when make-it-in-germany publishes a new edition.
 */
(function (root) {
  var SOURCE = { edition: "2024", checked: "2026-12-11", url: "https://www.make-it-in-germany.com/fileadmin/1_Rebrush_2022/a_Fachkraefte/PDF-Dateien/3_Visum_u_Aufenthalt/2024_Mangelberufe_EN.pdf" };

  var LIST = [
    ["1321", "Manufacturing managers", "plant manager, production manager, factory manager, manufacturing manager, plant head, production head"],
    ["1322", "Mining managers", "mine manager, quarry manager, mining manager"],
    ["1323", "Construction managers", "construction manager, construction project manager, site manager, project manager construction"],
    ["1324", "Supply, distribution and related managers", "supply chain manager, logistics manager, warehouse manager, procurement manager, purchase manager, distribution manager"],
    ["1330", "Information and communications technology service managers", "it manager, engineering manager, it project manager, delivery manager, technical project manager, it head, cto, chief technology officer, scrum master, it operations manager"],
    ["1341", "Childcare services managers", "daycare manager, creche manager, childcare centre manager, preschool manager"],
    ["1342", "Health services managers", "hospital administrator, hospital manager, healthcare manager, clinic manager, health services manager"],
    ["1343", "Aged care services managers", "old age home manager, elderly care manager, aged care manager"],
    ["1344", "Social welfare managers", "ngo manager, social welfare manager, social work manager"],
    ["1345", "Education managers", "principal, school principal, headmaster, headmistress, dean, academic director, vice principal"],
    ["1346", "Financial and insurance services branch managers", "bank branch manager, branch manager bank, insurance branch manager, branch head bank"],
    ["1349", "Professional services managers not elsewhere classified", "library manager, legal services manager"],
    ["2111", "Physicists and astronomers", "physicist, astronomer, astrophysicist"],
    ["2112", "Meteorologists", "meteorologist, weather scientist"],
    ["2113", "Chemists", "chemist, analytical chemist, research chemist, r&d chemist, qc chemist"],
    ["2114", "Geologists and geophysicists", "geologist, geophysicist, hydrogeologist"],
    ["2120", "Mathematicians, actuaries and statisticians", "mathematician, actuary, actuarial analyst, statistician, biostatistician, data scientist"],
    ["2131", "Biologists, botanists, zoologists and related professionals", "biologist, botanist, zoologist, microbiologist, biotechnologist, life scientist, research scientist biology, molecular biologist"],
    ["2132", "Farming, forestry and fisheries advisers", "agronomist, agriculture officer, agricultural scientist, horticulturist, forestry officer, fisheries officer"],
    ["2133", "Environmental protection professionals", "environmental scientist, environmental officer, sustainability consultant, sustainability manager"],
    ["2141", "Industrial and production engineers", "industrial engineer, production engineer, manufacturing engineer, process engineer, quality engineer, planning engineer"],
    ["2142", "Civil engineers", "civil engineer, structural engineer, site engineer, highway engineer, geotechnical engineer"],
    ["2143", "Environmental engineers", "environmental engineer, water engineer, waste management engineer"],
    ["2144", "Mechanical engineers", "mechanical engineer, automobile engineer, automotive engineer, design engineer, aeronautical engineer, aerospace engineer, hvac engineer, maintenance engineer, marine engineer, thermal engineer"],
    ["2145", "Chemical engineers", "chemical engineer, petrochemical engineer"],
    ["2146", "Mining engineers, metallurgists and related professionals", "mining engineer, metallurgist, metallurgical engineer, petroleum engineer"],
    ["2149", "Engineering professionals not elsewhere classified", "biomedical engineer, safety engineer, materials engineer, textile engineer, agricultural engineer, fire engineer"],
    ["2151", "Electrical engineers", "electrical engineer, power engineer, power systems engineer"],
    ["2152", "Electronics engineers", "electronics engineer, embedded engineer, embedded systems engineer, vlsi engineer, hardware engineer, instrumentation engineer, electronics and communication engineer"],
    ["2153", "Telecommunications engineers", "telecom engineer, telecommunications engineer, rf engineer, telecom network engineer"],
    ["2161", "Building architects", "architect, building architect"],
    ["2162", "Landscape architects", "landscape architect"],
    ["2163", "Product and garment designers", "fashion designer, product designer, industrial designer, garment designer, textile designer, footwear designer, jewellery designer"],
    ["2164", "Town and traffic planners", "urban planner, town planner, traffic planner, transport planner, city planner"],
    ["2165", "Cartographers and surveyors", "surveyor, land surveyor, cartographer, gis analyst, gis engineer"],
    ["2166", "Graphic and multimedia designers", "graphic designer, ui designer, ux designer, ui ux designer, visual designer, multimedia designer, animator, motion designer, web designer"],
    ["2211", "Generalist medical practitioners", "doctor, mbbs, general physician, medical officer, general practitioner, physician"],
    ["2212", "Specialist medical practitioners", "surgeon, specialist doctor, md doctor, consultant doctor, cardiologist, paediatrician, gynaecologist, orthopaedic, anaesthetist, radiologist, psychiatrist, dermatologist"],
    ["2221", "Nursing professionals", "nurse, staff nurse, registered nurse, gnm nurse, bsc nursing, nursing officer, icu nurse"],
    ["2222", "Midwifery professionals", "midwife, anm"],
    ["2250", "Veterinarians", "veterinarian, veterinary doctor, vet, bvsc"],
    ["2261", "Dentists", "dentist, dental surgeon, bds"],
    ["2262", "Pharmacists", "pharmacist, clinical pharmacist, hospital pharmacist, b pharm"],
    ["2263", "Environmental and occupational health and hygiene professionals", "ehs officer, hse officer, safety officer, industrial hygienist, occupational health officer"],
    ["2264", "Physiotherapists", "physiotherapist, physical therapist, bpt"],
    ["2265", "Dieticians and nutritionists", "dietician, dietitian, nutritionist, clinical nutritionist"],
    ["2266", "Audiologists and speech therapists", "audiologist, speech therapist, speech language pathologist"],
    ["2267", "Optometrists and ophthalmic opticians", "optometrist, ophthalmic optician"],
    ["2269", "Health professionals not elsewhere classified", "occupational therapist, podiatrist"],
    ["2310", "University and higher education teachers", "professor, assistant professor, associate professor, lecturer, university lecturer, college lecturer"],
    ["2320", "Vocational education teachers", "iti instructor, polytechnic lecturer, vocational trainer, vocational teacher"],
    ["2330", "Secondary education teachers", "teacher, secondary teacher, high school teacher, pgt, tgt, subject teacher"],
    ["2341", "Primary school teachers", "primary teacher, primary school teacher, prt"],
    ["2342", "Early childhood educators", "preschool teacher, kindergarten teacher, nursery teacher, montessori teacher, early childhood educator"],
    ["2351", "Education methods specialists", "curriculum designer, curriculum developer, instructional designer"],
    ["2352", "Special needs teachers", "special educator, special needs teacher, special education teacher"],
    ["2353", "Other language teachers", "language trainer, english trainer, ielts trainer, language teacher, german teacher, french teacher"],
    ["2354", "Other music teachers", "music teacher"],
    ["2355", "Other arts teachers", "art teacher, dance teacher, drawing teacher"],
    ["2356", "Information technology trainers", "it trainer, technical trainer, coding instructor, software trainer"],
    ["2359", "Teaching professionals not elsewhere classified", "tutor, academic coach"],
    ["2511", "Systems analysts", "systems analyst, system analyst, business systems analyst, technical analyst, solution architect, sap consultant, erp consultant, functional consultant, data analyst"],
    ["2512", "Software developers", "software engineer, software developer, sde, developer, programmer, full stack developer, backend developer, java developer, python developer, dotnet developer, net developer, android developer, ios developer, mobile app developer, game developer, machine learning engineer, ml engineer, ai engineer, data engineer, devops engineer, cloud engineer, salesforce developer"],
    ["2513", "Web and multimedia developers", "web developer, frontend developer, front end developer, wordpress developer, react developer, angular developer"],
    ["2514", "Applications programmers", "application developer, applications programmer, app developer"],
    ["2519", "Software and applications developers and analysts not elsewhere classified", "software tester, qa engineer, test engineer, automation tester, quality analyst, manual tester, sdet"],
    ["2521", "Database designers and administrators", "database administrator, dba, database developer, sql developer, data architect"],
    ["2522", "Systems administrators", "system administrator, systems administrator, sysadmin, linux administrator, windows administrator, cloud administrator"],
    ["2523", "Computer network professionals", "network engineer, network administrator, network specialist"],
    ["2529", "Database and network professionals not elsewhere classified", "cyber security analyst, cybersecurity engineer, security analyst, information security analyst, soc analyst, ethical hacker, penetration tester"]
  ];

  var OCCUPATIONS = LIST.map(function (r) {
    return { code: r[0], title: r[1], kw: r[2].split(",").map(function (s) { return s.trim(); }).filter(Boolean) };
  });

  var GENERIC = { "of": 1, "and": 1, "the": 1, "in": 1, "senior": 1, "junior": 1, "lead": 1, "associate": 1, "assistant": 1, "trainee": 1, "sr": 1, "jr": 1, "related": 1, "professionals": 1, "not": 1, "elsewhere": 1, "classified": 1 };

  var MIN_SCORE = 1.2; // drops single generic-word hits like "manager" or "engineer"

  function norm(s) {
    return " " + String(s || "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9+#]+/g, " ").replace(/\s+/g, " ").trim() + " ";
  }
  function stem(t) { return t.length > 4 ? t.replace(/(ers|ists|ians|ors|s)$/, function (m) { return m === "s" ? "" : m.slice(0, -1); }) : t; }
  function tokens(s) { return norm(s).trim().split(" ").filter(function (t) { return t && !GENERIC[t]; }).map(stem); }

  /* Returns up to `limit` matches: [{ code, title, score, via }] best first. */
  function match(input, limit) {
    limit = limit || 6;
    var q = norm(input);
    var qt = tokens(input);
    if (qt.length === 0) return [];
    var out = [];
    OCCUPATIONS.forEach(function (o) {
      var best = 0, via = "";
      // 1. whole-phrase hit on a known job title (strongest)
      o.kw.forEach(function (k) {
        var nk = norm(k);
        if (q.indexOf(nk) >= 0) {
          var s = 2 + nk.trim().split(" ").length * 0.5;
          if (s > best) { best = s; via = k; }
        }
      });
      // 2. token overlap with official title + keywords
      var pool = {};
      tokens(o.title + " " + o.kw.join(" ")).forEach(function (t) { pool[t] = 1; });
      var hit = qt.filter(function (t) { return pool[t]; }).length;
      var overlap = hit / qt.length;
      if (overlap >= 0.5 && overlap * 1.5 > best) { best = overlap * 1.5; via = via || "similar words"; }
      if (best >= MIN_SCORE) out.push({ code: o.code, title: o.title, score: Math.round(best * 100) / 100, via: via, strength: best >= 2.5 ? "strong" : "possible" });
    });
    out.sort(function (a, b) { return b.score - a.score || a.code.localeCompare(b.code); });
    return out.slice(0, limit);
  }

  var api = { OCCUPATIONS: OCCUPATIONS, SOURCE: SOURCE, match: match };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.OC_OCCUPATIONS = api;
})(this);
