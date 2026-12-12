# P3 sections: Sinan Can Demir

This file is a copy of my parts of the working Google Doc (Seker does not accept Google Docs
history as evidence).

## 0.2 Individual contribution record (my row)

| Team member | What this person produced for P3 | Evidence | Verifiable at |
|---|---|---|---|
| Sinan Can Demir | Event details view, "Copy link" and "Add to calendar" (src/components/EventDetails.tsx, src/lib/share.ts, src/lib/ics.ts, 2 lines in src/App.tsx); tests T-SD1–T-SD6 (tests/unit/); end-time fix in src/lib/ics.ts, src/types.ts and 3 lines of scripts/collect/utd.js (PR #31); report sections 0.4, 7, 8 (own) and 9; video lead (clip folder, final edit and upload) | Commits: 07894ac (feature), 95adb1b (end-time fix). PRs: #17, #31 | https://github.com/AO2-Git/whoosh-events/pull/17 and /pull/31 |

## 0.4 Changes since P2

P2 feedback (Canvas, Nov 16): team 43/48, total 55/60. Seker named three things that held the
team score down; the third (the two open questions) gets one row per question. The parts Seker praised (0.2 change record, self-review log, ADR alternatives,
deployment view) needed no change.

| P2 feedback or finding | What we changed | Where to see it |
|---|---|---|
| "The template's instruction text is still in section 0 and section 6." | Every "► Owner" line and grey instruction paragraph is deleted before export. Each owner deletes their own and the submitter checks the whole PDF before submitting. | This P3 report: sections 0 and 6 (and every other section) have no template instruction text. |
| "Several evidence cells in 9.1 read 'None yet (website development in progress)'." | The website now exists and each requirement points to a test ID. Where nothing tests it yet, the cell says NONE and why, instead of "None yet". Examples: FR-02 → T9–T11, T13, T18; FR-08 → T12, T19, T20, T23; FR-06 → T-SD1, T-SD2; FR-10 → T-SD3, T-SD4, T4, T24; FR-11 → T-EL1–T-EL3. | §4.2 (requirement → test ID or NONE) and §4.3 (test inventory); tests in tests/unit/ on main |
| Open question Q1 ("Is 1 hour refresh the right one") still "open/in progress", assumption "1 hours". | We chose hourly and built it: a GitHub Action scheduled every hour runs the collector and commits events.json only when the events changed. Not met yet: GitHub skips many scheduled runs (see §1), so data can be much older than 2 hours (QR-03). No automated test covers freshness (NONE in §4.2). | .github/workflows/collect.yml (cron '0 * * * *'), PR #18; §4.2 "Data freshness" row |
| Open question Q2 ("Do the robots.txt rules and terms of use for both sources allow scraping at this frequency") still "open/in progress", assumption "allowed". | UTD side: answered by not scraping. The collector reads UTD's public calendar API (calendar.utdallas.edu/api/2/events) instead of the web pages, so the robots.txt question no longer applies. Nebula side: still open. The Nebula collector (scripts/collect/nebula.js, PR #32) reads the public events page, at most 3 pages per run, and robots.txt and the terms of use are not yet confirmed. | scripts/collect/utd.js (PR #19); scripts/collect/nebula.js (PR #32); §4.7 limitations |

## 4.3 Test inventory (my rows)

| ID | What it exercises | Oracle (expected result) | Source of that oracle | Result |
|---|---|---|---|---|
| T-SD1 | .ics for a timed event (Career Fair, 2026-12-07, 14:00, SU Ballroom) | The file has title "Career Fair", start 20261207T140000 and location "SU Ballroom" | FR-06; UC-04 | Pass |
| T-SD2 | .ics for an event with no time and no location, on Dec 31 | All-day event that starts Dec 31, 2026 and ends Jan 1, 2027; no location line | FR-06, FR-07 | Pass |
| T-SD3 | Copy link for every event in public/data/events.json (41 sample events when written) | Each link opens the same event ID | FR-10 (its acceptance test); UC-02 steps 2–4 | Pass |
| T-SD4 | Copy link for an ID with &, #, ? and spaces | The link still opens that exact ID; a link with no ?event= opens nothing | FR-10 | Pass |
| T-SD5 | .ics end time: event 14:00 with end 16:30; no end; end 13:00 (before the start) | Ends 16:30; ends 15:00 (1-hour default); ends 15:00 (bad end ignored) | FR-06; our stated 1-hour default (src/lib/ics.ts) | Pass |
| T-SD6 | A UTD API showing (S.T.A.R.S., 00:01–23:50) through normalizeUtdEvent into the .ics; a showing that ends the next day | endTime 23:50 and DTEND 23:50; next-day end gives no endTime and the 1-hour default | FR-06; the real UTD Calendar API record (event 53781090487622) | Pass (failed before PR #31) |

## 7 Demonstration plan

| | |
|---|---|
| The end-to-end scenario we will show | Our GitHub Action, scheduled hourly (GitHub skips many runs), collects UTD Calendar and Nebula events into one file. A student opens Whoosh Events, sees the list, picks the tag "Arts & Culture" so only those events remain, opens one event, reads its description, copies its link and adds it to their calendar. |
| Who presents which part | Part 1 (about 6 min, shared demo): Ahmed: title, problem, scope (0:45) · Austin: system diagram and hourly job (1:00) · Jaiom: same event on UTD Calendar and our site (0:30) · Ahmed: list and "load more" (0:20) · Atharva: "Arts & Culture" filter (0:30) · Sinan: open event, copy link, add to calendar (0:45) · Habib: a source site down, events still there (0:30) · Jaiom: testing (0:45) · Atharva: traceability (0:30) · Habib: limitations (0:30) · Sinan: who did what (0:15). Part 2 (about 2 min each, own voice): every member shows what they built running, one test and where its expected value came from (FR/UC), one thing they got wrong and fixed, and one limit. |
| What we will show live vs. from a recording | Everything is recorded (Seker's Dec 4 format): Part 1 on the project with a working demo, then Part 2 per member. Each member records their own clips (screen + voice); Sinan stitches them into one video. Part 1 clips are recorded on the deployed site, whoosh-events.vercel.app, where it already had the feature (for example Jaiom's clip). The filters and the end-time fix were not on main when the clips were recorded, so those clips were recorded on a running build of the branch code instead: Atharva's in a GitHub Codespace (npm run dev) and Sinan's end-time demo on a local build of preproduction (localhost); Sinan's Part 1 clip is on the deployed site. All show real events from UTD Calendar, but from different hourly snapshots (Dec 9 to Dec 11), so a few events at the top of the list differ between clips. The final video is on UTD OneDrive/Box (anyone at UTD can open) and its link is on page 1 of this report. |
| Fallback if the live run fails | If the deployed site fails or does not have a merged fix yet, the clip is recorded on a local build (npm run collect, then npm run dev), and the address bar (localhost) shows it. |
| Data we will use (no real personal data, no credentials) | Public events from UTD Calendar and Nebula Labs, and one shared demo event: "Graduating Students Exhibition" (UTD Calendar, Dec 11, 2026, 6:30 PM, SP/N Gallery, tag Arts & Culture). No personal data, passwords or tokens on screen. |

## 8 Individual evidence (my paragraph)

ICS is mine: "Add to calendar" is the event reminder creator. It turns an event into an .ics file
that a student can open in their own calendar (src/lib/ics.ts). I also made the event details view and
"Copy link" (src/components/EventDetails.tsx, src/lib/share.ts) and tests T-SD1–T-SD6. A grader can
verify this in PR #17 (commit 07894ac) and PR #31 (commit 95adb1b) at
https://github.com/AO2-Git/whoosh-events. One thing I got wrong: initially I trusted the sample data to
test my part, but it didn't work out as intended. The sample data had no end times, so every calendar
entry lasted 1 hour. The real UTD data does have end times, and 65 of 114 timed showings ended at the
wrong time in the .ics file. I fixed it in PR #31 and added T-SD5 and T-SD6, which fail on the old code.
Next time I will make sure that the tests as well as the data are good.

## 9 AI-use log (my row)

| Member | Tool and version | What it was used for | How the output was verified |
|---|---|---|---|
| Sinan Can Demir | Claude Code (Claude Sonnet 5.5), Dec 2026 | Wrote the first version of EventDetails.tsx, ics.ts, share.ts, the 2 lines in App.tsx and tests T-SD1–T-SD4, and drafted the PR #17 description. Later checked my feature against the real UTD data, found the end-time bug, and wrote the fix, T-SD5–T-SD6 and the PR #31 description (PR #31). Drafted report sections 0.2, 0.4, 4.3, 7 and 9, arranged section 8 from my answers, and wrote my video script and the script that joins the clips. Commits 07894ac and 95adb1b carry a Claude co-author line. | I ran npm test (4 pass) and npm run build. For PR #31, Claude Code ran npm test (43 pass in 6 files) and npm run build and checked that T-SD5 and T-SD6 fail on the old code; I ran the feature on the live site and on a local build while recording my video. I broke the .ics code on purpose and both .ics tests failed. In Chrome, I clicked "Copy link" and the pasted link opened the same event; I clicked "Add to calendar" and checked the downloaded .ics title, date, time and place against the event. |
