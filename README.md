# upGrad Germany Opportunity Card Eligibility Checker

Counsellor-led checker for VCs. Live anabin lookup for the learner's university.

## Deploy (GitHub → Netlify, no CLI needed)
1. Push this whole folder to a GitHub repo.
2. In Netlify: Add new site → Import from GitHub → pick the repo. `netlify.toml` already sets:
   - build command `python3 build.py`, publish folder `dist`
   - functions folder `netlify/functions` (the anabin lookup)
3. Open the site URL and do one real search (e.g. "Mumbai") to confirm the anabin lookup.

## How the anabin lookup works
anabin's public API (`anabin.kmk.org/api/public/institution`) only answers requests from anabin's own website. The browser blocks other sites from calling it. So the page calls `/.netlify/functions/anabin`, which queries anabin server-side, filters to India and returns name, type and status:
- **H+** → recognised → answer set to **Yes**
- **H+/-** → recognised only for some degrees/types → **Not sure** (check the specific degree)
- **H-** → not recognised → **No**

It expands common abbreviations (VTU, SPPU, AKTU…), ranks results by similarity, retries once with the distinctive words if nothing is found, and tells the counsellor when the input looks like an affiliated college (anabin lists universities). Results are cached for 24 hours, and a search runs only when the counsellor clicks "Check anabin". The lookup only works on the hosted site. When the HTML file is opened directly, it shows a link to anabin instead.

anabin can change its API without notice. If lookups start failing, the page falls back to a manual "Check on anabin" link.

## Shortage occupation check
`src/occupations.js` holds the official list ("List of shortage occupations according to Section 18g AufenthG", make-it-in-germany.com, 2024 edition, ISCO-08 codes). That list is the one the Opportunity Card page links to for the shortage-occupation point. It's a PDF with no live feed, so it's built into the page. Each entry also has common Indian job titles (upGrad's additions) to help matching. The counsellor confirms the match, and "Possible" matches are flagged to double-check. When make-it-in-germany publishes a new edition, update the list and `SOURCE`.

## Edit rules
All eligibility numbers are in `src/rules.js`. Points, thresholds and the 2026 funds amount (€1,091/month) were checked against make-it-in-germany.com on 11 Dec 2026 (`lastVerified`). Re-check each January.

## How upGrad helps (result panel and PDF report)
`program.js` holds the "How upGrad helps" line shown under each step of the plan, and the "What your upGrad program covers" box. Both appear in the result panel and in the "Save as PDF" report. The text follows the services list in the Opportunity Card offer letter (4 Dec 2026): don't add a service the offer letter doesn't cover. A plan step with no `help` entry (e.g. IELTS, recognition, spouse) shows no help line.

## Rebuilding index.html
The deployed `index.html` is `index (1).html` with `rules.js`, `occupations.js`, `scoring.js`, `program.js` and `app.js` inlined. After editing any of them, rebuild `index.html` (replace each `<script src="...">` tag with the file's contents), or the live site won't change.

## Tests
- `node --test src/scoring.test.js src/occupations.test.js`
- `node --test netlify/functions/anabin.test.mjs`
