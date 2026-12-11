# Tasks: upGrad Germany Opportunity Card Eligibility Checker

Plan: `tasks/plan.md`

> **Scope for 11 Dec (counsellor-led VC tool):** Tasks 1, 2, 3, 4, 7 + a "Copy summary / Save PDF" action. Tasks 5–6 parked (self-serve lead capture). Task 9 = Rishab deploys the single HTML file.

---

## Task 1: Rules config + scoring engine

**Description:** Encode the Opportunity Card rules as data (`rules.js`) and write a pure `score(answers)` function that returns `{ route, basicRequirementsMet, missingRequirements[], points, breakdown[], status, tips[] }`. This is the riskiest part, so it's built and tested first.

**Acceptance criteria:**
- [ ] All thresholds, points values, blocked-account amount and "last verified" date live in `rules.js` only
- [ ] `score()` returns the correct status for the fast-track, eligible, close (4–5) and not-eligible cases
- [ ] `tips[]` names the cheapest path to 6 points (e.g. "Reach German A2 → +1")

**Verification:**
- [ ] Tests pass: `node --test scoring.test.js` (at least 8 personas, e.g. 28-yr B.Tech with 3 yrs exp + English B2 → 4 pts → Close; same person with German A2 → 5; with A2 + partial recognition → 9)
- [ ] Manual check: Rishab reviews `rules.js` against make-it-in-germany.com

**Dependencies:** None
**Files likely touched:** `rules.js`, `scoring.js`, `scoring.test.js`
**Estimated scope:** Small

---

## Task 2: Branded wizard shell + basic-requirements gate

**Description:** A single page in upGrad branding, with a one-question-per-screen wizard, a progress bar and back/next. It covers the three basic requirements (qualification, language minimum, funds awareness) and shows a provisional pass or fail. This is the first slice that works end to end.

**Acceptance criteria:**
- [ ] upGrad logo, colours and font applied, readable at 360px width
- [ ] Qualification question includes a "Not sure if recognised" option
- [ ] Failing a basic requirement shows which one and why, in plain language

**Verification:**
- [ ] Manual check: complete the flow on desktop and a phone-width viewport
- [ ] No console errors

**Dependencies:** Task 1
**Files likely touched:** `index.html`, `styles.css`, `app.js`, `assets/`
**Estimated scope:** Medium

---

## Checkpoint: Foundation
- [ ] `node --test` green
- [ ] Rishab signs off rules + look and feel

---

## Task 3: Points questions + live score

**Description:** Add the scoring questions: work experience, German level, English level, age, previous stay in Germany, partner applying, and shortage occupation / partial recognition. A small points meter updates as the user answers.

**Acceptance criteria:**
- [ ] Every points criterion in the plan has exactly one question
- [ ] Meter shows `X / 6` and matches `score()` output at every step
- [ ] Fast-track users skip the points questions

**Verification:**
- [ ] Manual check: run the 8 test personas through the UI and match the test results
- [ ] Tests pass: `node --test`

**Dependencies:** Task 2
**Files likely touched:** `app.js`, `index.html`, `styles.css`
**Estimated scope:** Medium

---

## Task 4: Result screen

**Description:** The final screen shows the status headline, a points breakdown table, the gap tips, the funds reminder (blocked account) and a "Book your free eligibility call" CTA.

**Acceptance criteria:**
- [ ] All four result states render with distinct, on-brand messaging
- [ ] "Close" state shows the specific steps to reach 6 points
- [ ] CTA is visible without scrolling on mobile

**Verification:**
- [ ] Manual check: screenshot each state at 360px and 1280px

**Dependencies:** Task 3
**Files likely touched:** `app.js`, `index.html`, `styles.css`
**Estimated scope:** Small

---

## Task 5: Lead capture → Google Sheet

**Description:** A form (name, phone, email, city, consent checkbox) placed according to the lead-gate decision (Open Question 1). It posts the answers and the score to a Google Sheet through an Apps Script web app.

**Acceptance criteria:**
- [ ] Indian mobile number validated (10 digits) and email format checked
- [ ] One sheet row per submission with all answers, points, status and timestamp
- [ ] Failure shows a friendly retry message and loses no data the user typed

**Verification:**
- [ ] Manual check: submit 3 test leads and confirm the rows in the sheet
- [ ] Manual check: simulate a network failure and confirm the retry works

**Dependencies:** Task 4 (and answer to Open Questions 1 & 4)
**Files likely touched:** `app.js`, `index.html`, `apps-script/Code.gs`
**Estimated scope:** Medium

---

## Task 6: Lead priority tag + UTM capture

**Description:** Tag every lead Hot (eligible / fast track), Warm (close, or "not sure" on recognition) or Cold (basic requirement missing). Store `utm_source/medium/campaign` from the URL, so paid-campaign quality can be measured.

**Acceptance criteria:**
- [ ] Priority column populated correctly for every status
- [ ] UTM values stored, and blank when absent (no errors)

**Verification:**
- [ ] Tests pass: priority mapping covered in `node --test`
- [ ] Manual check: open `?utm_source=meta&utm_campaign=oc_test`, submit, check the sheet

**Dependencies:** Task 5
**Files likely touched:** `scoring.js`, `scoring.test.js`, `app.js`, `apps-script/Code.gs`
**Estimated scope:** Small

---

## Checkpoint: Core Features
- [ ] Full flow on a real phone: land → answer → lead saved → result → CTA
- [ ] Sales lead reviews the sheet columns and confirms they're usable for calling

---

## Task 7: Disclaimer, consent and rules stamp

**Description:** Add a "likely eligible, not a legal decision" disclaimer, a privacy/consent line linked to upGrad's policy, and a footer "Rules last verified: <date>" read from `rules.js`.

**Acceptance criteria:**
- [ ] Disclaimer visible on the result screen
- [ ] Form can't be submitted without consent
- [ ] Verified date comes from config, not hard-coded in HTML

**Verification:**
- [ ] Manual check: try submitting without consent

**Dependencies:** Task 5
**Files likely touched:** `index.html`, `app.js`, `rules.js`
**Estimated scope:** XS

---

## Task 8: Mobile QA, accessibility, analytics

**Description:** Test on Android Chrome and iOS Safari. Check keyboard navigation, labels and contrast. Fire analytics events (start, each step, result status, lead submitted, CTA click) for the funnel.

**Acceptance criteria:**
- [ ] Works on Android Chrome + iOS Safari with no layout breaks
- [ ] All inputs have labels, and contrast passes AA
- [ ] Funnel events visible in the analytics debug view

**Verification:**
- [ ] Manual check: Lighthouse mobile score ≥ 90 for performance and accessibility

**Dependencies:** Tasks 4–7 (and Open Question 6)
**Files likely touched:** `index.html`, `styles.css`, `app.js`
**Estimated scope:** Small

---

## Task 9: Deploy + link into funnel

**Description:** Push to GitHub, deploy on Netlify (or upGrad hosting), and link the checker from the OC landing page, the webinar follow-up and the sales WhatsApp templates.

**Acceptance criteria:**
- [ ] Live URL loads over HTTPS in under 2s on 4G
- [ ] A test lead from the live URL lands in the production sheet
- [ ] Links in place on the landing page and webinar follow-up

**Verification:**
- [ ] Manual check: end-to-end test from a phone on mobile data

**Dependencies:** Task 8
**Files likely touched:** `netlify.toml`, `README.md`
**Estimated scope:** Small

---

## Checkpoint: Complete
- [ ] All acceptance criteria met
- [ ] InfoSec/compliance go-ahead for PII collection
- [ ] Rules re-verified on launch day
- [ ] Ready for paid traffic
