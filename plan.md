# Implementation Plan: upGrad Germany Opportunity Card Eligibility Checker

## Overview
A mobile-first, upGrad-branded web tool. A prospect answers about 10 quick questions and sees whether they are likely eligible for Germany's Opportunity Card (Chancenkarte), their points score out of the 6 needed, and what would raise it. Every completed check is saved as a lead with an eligibility tag. Sales then knows who to call first. The "free eligibility check" hook in the sales call flow gets a self-serve version, and paid OC leads get filtered before anyone dials.

**Business goal:** Raise immigration lead-to-paid from about 1.5% toward 10%. Before any call, the checker sorts leads into OC-eligible prospects and junk (blue-collar or no-qualification) leads, and it pre-sells the ₹65,000 OC service.

## Decisions (11 Dec 2026)
- **Counsellor-led, not self-serve.** The counsellor runs the checker live on the VC with the learner. That means no lead gate and no Sheet capture for v1. The counsellor already has the lead, so a **Copy summary** button (for the CRM / WhatsApp) and **Save as PDF** replace Tasks 5–6.
- **Layout for screen-share.** One page with large tap targets and a sticky score panel, so the learner watches their points add up. The counsellor can show "what if" changes live (e.g. "German A2 → +1").
- **Branding:** upGrad colours and wordmark from the existing Global Visa Services page. Brand values are CSS variables and the logo is one `<img>`, so either can be swapped.
- **Build today:** Tasks 1–4 + 7 ship today. Tasks 5–6 (self-serve lead capture) are parked until it's used on paid traffic.

- **Facts in, verdict out (11 Dec, v2).** Questions only ask what the learner knows: where they studied, qualification type, university name (checked live on anabin), field (mapped to the shortage list in `rules.js`), recognition application status, certified German level, IELTS band, age, experience, funds. The checker decides recognition and eligibility, and builds a step-by-step plan (required fixes → points steps with projected score → to-dos), plus other ways to add points.

- **Official lookups (11 Dec, v3).** Learner types their college/university → live anabin check (abbreviations, ranking, college → university prompt; ZAB Statement of Comparability as fallback). Learner types their job title → matched against the official Section 18g shortage list (2024 edition, built in). Rules verified against make-it-in-germany.com on 11 Dec 2026 (funds €1,091/month for 2026; sponsor declaration accepted).

## Eligibility logic (verified 11 Dec 2026)
Based on the rules in force since June 2024. **Every number below lives in one config file (`rules.js`) and must be checked against make-it-in-germany.com / the Federal Foreign Office before go-live.**

**Route A: fast track.** A fully recognised foreign qualification, or a German degree or vocational qualification → eligible without points.

**Route B: points route.** All three basic requirements must be met:
1. A university degree, or vocational training of at least 2 years, that is state-recognised in the home country (for degrees, this means the institution is H+ in anabin)
2. German at A1 or above, or English at B2 or above
3. Proof of funds: a blocked account at the monthly amount set for the year. The amount changes every year, so it is kept in config.

The points (6 or more needed):

| Criterion | Points |
|---|---|
| Partial recognition of qualification in Germany | 4 |
| Qualification in a shortage occupation (Engpassberuf) | 1 |
| Work experience: 5 of last 7 years / 2 of last 5 years | 3 / 2 |
| German A2 / B1 / B2+ | 1 / 2 / 3 |
| English C1+ (or native) | 1 |
| Age under 35 / 35–40 | 2 / 1 |
| Previous legal stay in Germany of 6+ months in the last 5 years (not tourism) | 1 |
| Spouse/partner who also qualifies and applies together | 1 |

**Result states:** `Eligible (fast track)` · `Eligible (X points)` · `Close (4–5 points, here's how to get to 6)` · `Not eligible yet (basic requirement missing)`.

## Architecture Decisions
- **Static single-page app (HTML/CSS/vanilla JS), no framework.** It loads fast on mobile for paid traffic and is easy to embed or link from the OC landing page. It matches the loan pre-check app setup: GitHub → Netlify, no CLI needed on the office laptop.
- **Rules kept separate from the UI.** `rules.js` (thresholds, points, blocked-account amount, "last verified" date) is separate from `scoring.js` (pure function: answers → result). When Germany changes the numbers, one file changes, and the scoring can be unit-tested without a browser.
- **Plain-language questions, not legal terms.** Ask "Is your university recognised by the government in India?" with a "Not sure" option, rather than "anabin H+". A "Not sure" answer lands the lead in a *counsellor check* bucket instead of failing them, since it's a sales opportunity, not a rejection.
- **Leads go to a Google Sheet via Apps Script** (the same pattern as LPE Evaluations), with UTM parameters, the score, the eligibility tag and a sales priority (Hot / Warm / Cold). A CRM push (e.g. LeadSquared) can replace this later without touching the UI.
- **The CTA on the result is "Book your free eligibility call"**, which feeds straight into the VC step of the sales flow.

## Task List
Detailed tasks with acceptance criteria are in `tasks/todo.md`.

### Phase 1: Foundation
- [x] Task 1: Rules config + scoring engine with tests
- [x] Task 2: Branded wizard shell + basic-requirements gate (first end-to-end slice)

### Checkpoint: Foundation
- [x] Scoring tests pass for all personas (13/13)
- [ ] Rishab confirms rules against official source and signs off brand look

### Phase 2: Core Features
- [x] Task 3: Points questions + live score
- [x] Task 4: Result screen with breakdown, gap tips and CTA
- [ ] Task 5: Lead capture form → Google Sheet
- [ ] Task 6: Lead priority tagging + UTM capture

- [x] Task 10: Live anabin lookup (Netlify Function proxy + search box sets home-recognition answer from H+ / H+/- / H-)

### Checkpoint: Core Features
- [ ] Full flow works on a phone: land → answer → lead saved → result → CTA
- [ ] Sales lead reviews the sheet output

### Phase 3: Polish & Launch
- [x] Task 7: Disclaimer, privacy/consent copy, "rules last verified" stamp
- [ ] Task 8: Mobile QA, accessibility, analytics events
- [ ] Task 9: Deploy to Netlify + link from OC landing page and webinar

### Checkpoint: Complete
- [ ] All acceptance criteria met
- [ ] InfoSec/compliance go-ahead obtained (PII collection)
- [ ] Ready for paid traffic

## Risks and Mitigations
| Risk | Impact | Mitigation |
|---|---|---|
| Rules or blocked-account amount change, or are recalled wrongly | High | Every number in `rules.js` with source link + "last verified" date. Verify before launch, recheck every January |
| Tool tells someone "eligible" and the embassy refuses | High | Wording is "likely eligible". Clear disclaimer. Final check always happens on the counsellor call |
| Users don't know whether their degree is recognised | Med | "Not sure" option routes to a counsellor-check tag instead of a fail |
| Collecting phone/email without compliance sign-off (Partner Hub precedent) | High | Raise with InfoSec in week 1, in parallel with the build. Consent checkbox + privacy link |
| Junk leads still come through | Med | Priority tag lets sales call Hot first. Not-eligible leads go to nurture, not the dialer |
| Apps Script quota / failures on traffic spikes (e.g. webinar) | Low | Retry + local fallback message. Monitor sheet during first campaign |

## Open Questions
1. **Lead gate:** collect name/phone *before* showing the result (more leads, lower completion) or *after* a teaser score (better completion)? Recommendation: show the eligible/not headline free, and gate the detailed breakdown + tips behind the form.
2. **Brand assets:** upGrad logo files, primary colours, font. Can these come from the existing Global Visa Services landing page?
3. **Hosting:** Netlify subdomain to start, or does it need to sit on programs.upgrad.com?
4. **Lead destination:** the "Immigration leads" Google Sheet, a new tab, or directly into the CRM the sales team dials from?
5. **Timing:** is this needed for the 12 Dec webinar? If so, ship Tasks 1–5 only as a v0.
6. **Tracking:** which pixels/analytics (GA4, Meta) does marketing need on the page?
7. **Shortage occupations:** use a short curated list (IT, engineering, nursing, etc.) or a single yes/no question?
