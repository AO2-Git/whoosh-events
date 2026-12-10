# P3 — Jaiom Rola: sections ready to paste into the report

Source: `Team 05 – P3 Final Report (WORKING DOC).pdf` and the P2 §10.2 plan.
Section text due **Tue Dec 8, 6 PM**. Report due Wed Dec 9, 11:59 PM. Demo Wed Dec 9, 1:00–1:12 PM, ECSS 2.306.
Seker does not accept Google Docs history, so this file is also committed as `docs/p3/sections/jaiom.md` through a PR a partner merges.

Everything under "Report text" is written to be pasted as is. Numbers come from branch `p3/jaiom-filter-tests` (built on `main` at `21da6f5`, after PRs #17, #18, #19, #21 and #22 merged): my collector code is commit `c925f6c` (merged as PR #19, merge commit `fbe08fa`), and the filter tests are the new commit on this branch (PR #24). Nothing is estimated.

---

## A. What is still open before you submit

| # | Item | What to do |
|---|------|-----------|
| 1 | **Get PR #24 reviewed and merged** (https://github.com/AO2-Git/whoosh-events/pull/24, base `preproduction`, head `96a0f85`, adds `tests/unit/filter.test.ts` and this file). Needs a reviewer who is not Jaiom | After it merges, replace `96a0f85` with the merge commit in §0.2 and §8 if you want the final hash (the head commit stays valid in history either way) |
| 2 | **Update your sections in the shared report** | Re-paste §0.2, 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 8, 9 and Appendix B from section B below. The old text in the PDF says filters are untested and the suite is 17 tests; both are now wrong |
| 3 | **Appendix B transcript** | A teammate who did not write §3.1 follows it on a different machine and pastes the session. Because the team now uses `main`, a plain `git clone` is correct. Then fill "Verified by" in §3.1 |
| 4 | **Mutation score** | Tried Stryker: it ran but every mutant "survived", even obvious ones (`return []`), so it was not detecting failures with Vitest 5.1.2. That 0% is not a real score and is not reported. §4.5 uses the assertion count instead |
| 5 | **Tell Habib (§3.3, §4.7)** | UTD collector uses the API instead of scraping; collector (due Nov 20) and tests (due Dec 2) were late; `nebula.js` is still empty, so the 19 Nebula events are stale |
| 6 | **Tell Atharva (§2.1, §5.1)** | `src/components/Filters.tsx` is still a "Coming soon" placeholder, so the filter logic is tested but not on the page; there is no Zod in `package.json` |
| 7 | **Late?** | The template says the report was due Wed Dec 9, 11:59 PM; check with the team whether it was submitted or extended |

Other people's sections (not here): Austin §0.1, 0.3, 3.1, A, C · Habib §3.2, 3.3, 4.7, 6 · Atharva §2.1, 2.2, 5.1, 5.2 · Sinan §0.4, 7, collects §9 · Ahmed §1.

Rules that decide marks: every oracle names a source (an FR, QR, ADR or use-case step); every §4.2 row ends in a test ID or NONE; §4.6 names a specific defect class; no credentials or real personal data; claims are checked against the repo at the deadline.

---

## B. Report text

### 0.2 Individual contribution record (Jaiom's row)

| Team member | What this person produced for P3 | Evidence | Verifiable at |
|---|---|---|---|
| Jaiom Rola | `scripts/collect/utd.js` (UTD Calendar collector using the calendar API), `scripts/collect/merge.js` (last-good-data fallback and duplicate removal), `scripts/collect/run.js` (collector runner); `tests/unit/collector.test.ts` (14 tests) and `tests/unit/filter.test.ts` (10 tests); report sections 4.1–4.6, 8, 9 and Appendix B | Commits: c925f6c (collector and collector tests, PR #19), 96a0f85 (filter tests, PR #24) and 10f8d4f (id fix and T24, PR [PR# after opening]). Sections: 4.1–4.6, 8, 9, Appendix B | https://github.com/AO2-Git/whoosh-events |

### 4.1 What we chose to test, and why

| What could go wrong | How bad would it be | What we did about it |
|---|---|---|
| A collector maps source fields wrongly (wrong date, missing title), so events show wrong data (QR-04, FR-05) | High. Students plan around wrong times; QR-04 is MUST | Unit tests on normalization using hand-made records shaped like the UTD API, checking title, date, time, location, organizer and source (T1–T4, T13, T14) |
| One source is down during the hourly run and its events vanish from the list (QR-06, ADR-02) | High. Half the list disappears with no error shown | Tests of the merge step with one and both sources failing, and of the collector throwing on an HTTP error (T5, T6, T16) |
| The same event from two sources shows twice, or two different events are merged (FR-03) | Medium. Clutter, or a lost event | Dedupe tests: same title, date and time merge; a different date, or a time one minute apart, does not (T7, T8, T15) |
| A filter shows the wrong events or misses matching ones (FR-02, FR-08) | High. FR-02 is MUST and is the main way users find events | Tests of the filter functions in `src/lib/filter.ts`: every event shown has the chosen tag or organizer and none is missing, plus empty results, events with no tags or organizer, and combined filters (T9–T12, T18–T23). These test the logic only; the filter controls on the page (`Filters.tsx`) were still a placeholder, so they are not tested |

### 4.2 Partitions and boundaries

| Input | Classes the spec distinguishes | Boundary values | Test ID, or NONE |
|---|---|---|---|
| Source availability (QR-06) | both up · one down · both down | one down; both down | T5 (one down) · T6 (both down) · T16 (HTTP error) |
| Event time field (FR-07) | time given · time blank | `""` | T2 · T3 |
| Event location and organizer (FR-07) | present · blank | blank | T1 (present) · T3 (blank) |
| Record completeness (QR-04) | title and link present · title blank · link blank | blank title; blank link | T1 · T14 · T14 |
| Duplicate detection (FR-03) | same event on both sources · same title, different date · same title and date, different time | dates one day apart; times one minute apart | T7 · T8 · T15 |
| Result pages (FR-05) | one page · several pages | last page (`next_page` empty) | T17 (two pages) · NONE for zero pages |
| Event ids (FR-10) | one showing · several showings on different days · several showings on the same day | two showings on the same day | T4 (different days) · T24 (same day) |
| Tag mapping (FR-02) | known UTD topic · unknown topic | unknown topic | T13 |
| Tag filter (FR-02) | tag with matches · tag with no matches · event with no tags · several tags · no tag chosen | 0 matches; 1 match; `""` and `"All"` | T9 · T10 · T11 · T9 (event with two tags) · T18 |
| Organizer filter (FR-08) | organizer with matches · organizer not present · organizer blank · no organizer chosen | blank organizer; `""` and `"All"` | T12 · T19 · T19 · T23 |
| Tag and organizer together (FR-02, FR-08) | both match · only one matches | tag matches, organizer does not | T21 |
| Organizer dropdown list (FR-08) | organizers present · duplicates · blank organizer | duplicate; blank | T20 |
| Upcoming only (FR-01, FR-05) | event today · event yesterday · event tomorrow | yesterday hidden; today and tomorrow shown | T-EL9 (Ahmed, `eventList.test.ts`) |
| Page size (FR-01, FR-11) | 20 or fewer events · 21–40 · more than 40 | 19, 20, 21; 45 events | T-EL1 · T-EL2 · T-EL3 (Ahmed, `eventList.test.ts`) |
| Data freshness (QR-03) | refreshed within 2 hours · older | 2h00 / 2h01 | NONE (needs the live hourly job) |
| Page load time (QR-01, QR-02) | 3 s or less · more | 3.0 s | NONE (manual DevTools measurement, not automated) |

### 4.3 Test inventory (Jaiom's rows)

T1–T8, T13–T17 and T24 are in `tests/unit/collector.test.ts`; T9–T12 and T18–T23 are in `tests/unit/filter.test.ts`. Expected values were derived from the requirement text and from hand-made input records, not from running the code.

| ID | What it exercises | Oracle: expected result | Source of that oracle | Result |
|---|---|---|---|---|
| T1 | UTD record normalized | Title (whitespace trimmed), date `2026-12-10`, location, organizer, source `UTD Calendar` and source link equal the input record's values | FR-05, FR-07, QR-04 | Pass |
| T2 | Timed event | `time` is `14:30`, the start time on the record | FR-07, QR-04 | Pass |
| T3 | Blank time, location, organizer | `time` is `""`, `location` and `organizer` are `null`; the event is kept | FR-07 ("Not listed" when the source leaves a field blank) | Pass |
| T4 | Stable ids | Same input gives the same ids twice; two dates of one event give different ids | FR-10 (a link must reopen the same event) | Pass |
| T5 | One source fails | The failed source's previous events remain; the other source is updated | QR-06 | Pass |
| T6 | Both sources fail | Output equals the previous events | QR-06 | Pass |
| T7 | Same event on both sources | Appears once (title match ignores case and spaces) | FR-03 | Pass |
| T8 | Same title, different dates | Two events kept | FR-03 | Pass |
| T9 | Tag filter, tag with matches | Events `a`,`b` for Career and `b`,`d` for Social (event `b` has two tags, so it appears in both); no other events | FR-02 | Pass |
| T10 | Tag nobody has | Empty list, no error | FR-02 | Pass |
| T11 | Event with no tags | Never returned for any tag | FR-02 | Pass |
| T12 | Organizer filter | `c`,`e` for ACM; `a`,`b` for Career Center; none missing | FR-08 | Pass |
| T13 | Tag mapping | A known UTD topic maps to one of our 7 tags; an unknown topic gives no `tags` | P2 §1.3, FR-02 | Pass |
| T14 | Record without title or link | Skipped, not guessed | QR-04 | Pass |
| T15 | Same title and date, times one minute apart | Two events kept | FR-03 | Pass |
| T16 | UTD returns HTTP 503 | The collector throws, so the fallback can run | QR-06 | Pass |
| T17 | Two result pages | Follows `next_page` until empty; both pages' events returned in order | FR-05 | Pass |
| T18 | No tag chosen (`""` or `"All"`) | All 5 events shown | FR-02 | Pass |
| T19 | Organizer nobody has; event with no organizer | Empty list; the no-organizer event is never shown | FR-08 | Pass |
| T20 | Organizer dropdown | `All`, then each organizer once, blanks skipped | FR-08 | Pass |
| T21 | Tag and organizer together | Both must match: Career + Career Center gives `a`,`b`; Career + ACM gives none | FR-02, FR-08 | Pass |
| T22 | Input list unchanged | The original list is the same after filtering | FR-02 (the full list must stay available) | Pass |
| T23 | No organizer chosen (`""` or `"All"`) | All 5 events shown | FR-08 | Pass |
| T24 | Two showings of one event on the same day | Two events with two different ids | FR-10 (a link must open one event) and the ids-are-unique check in Austin's T-HJ4 | Pass (added after T-HJ4 failed on real data, see §4.4) |

### 4.4 Results

- **Tests written / passing / failing:** 24 / 24 / 0: 14 in `tests/unit/collector.test.ts` (T1–T8, T13–T17, T24) and 10 in `tests/unit/filter.test.ts` (T9–T12, T18–T23). The whole suite on `main` after this fix is 41 tests in 6 files, all passing (mine 24, Sinan's 4, Ahmed's 9 and Austin's 4 in `hourlyJob.test.ts`).
- **How the suite is run:** `npm ci`, then `npm test` (Vitest). `npm run coverage` adds the coverage report. No network is needed; the collector tests use hand-made records and a fake `fetch`, and the filter tests use five hand-made events.
- **Flaky tests:** none seen. The tests use no clock, network or randomness, so there is no obvious source of flakiness. I ran the suite only a handful of times, not enough to rule it out.
- **Defects found:** one real one, and it was not found by my tests. On a fresh clone of `main`, Austin's T-HJ4 ("every event has the fields the website reads, ids are unique") failed: `public/data/events.json` had duplicate ids, for example `utd-calendar-54603633191656-2026-12-15` four times. My collector built the id from the event id and the date, so one event with several showings on the same day got the same id. My T4 only tested showings on different days and passed. Fixed in `utd.js` by using the showing's own id (commit 10f8d4f), and added T24; a fresh `npm run collect` then gave 353 events with 0 duplicate ids, and all 41 tests pass. Also found while building, not by a test: my first `mergeSources` dropped the events of any source with no collector yet, which would have deleted the 19 Nebula events on the first run; no test covers that case.
- **Live check, not a test:** `npm run collect` against the real UTD API returned 323 events when I ran it on Dec 7. The hourly job's own run on `main` wrote 273 UTD and 19 Nebula events.

### 4.5 Two numbers, not one

Coverage was measured over my four files (`utd.js`, `merge.js`, `run.js`, `filter.ts`; Austin's `changed.js` is covered by his own tests, so it is left out): `npx vitest run --coverage --coverage.include='scripts/collect/utd.js' --coverage.include='scripts/collect/merge.js' --coverage.include='scripts/collect/run.js' --coverage.include='src/lib/filter.ts' tests/unit/collector.test.ts tests/unit/filter.test.ts`.

| Measure | Value | What it does and does not tell a reader |
|---|---|---|
| Statement or line coverage | 76.47% statements and lines (`utd.js` 97% statements and 100% of lines; `merge.js` and `filter.ts` do not appear in the report's list of partly covered files; `run.js` 0%) | Shows which code ran, not that anything was checked. `run.js`, which decides when a source counts as failed, is not run by any test |
| Branch coverage | 85.71% | Most branches in `utd.js`, `merge.js` and `filter.ts` were taken on both sides; the branches in `run.js` (the 0-events check and the all-sources-failed check) were not |
| Mutation score, or tests with no assertion | Mutation score not available: I ran Stryker, but it reported every mutant as surviving, even `return []`, so it was not detecting failures with Vitest 5.1.2, and I do not report that number. Instead: 0 of 24 tests have no assertion, and 0 only assert that nothing threw (37 `expect` calls across 24 tests) | Shows that every test checks a value. It does not show that the checks would fail on a wrong implementation; only a working mutation run would |
| Our one-sentence reading of the pair | | 76% coverage says how much of the collector and filter code the tests run, and 0 assertion-free tests says each one checks something, but neither tells us the checks are strong enough to fail on a wrong implementation, or that the live sources still look like our hand-made records. |

### 4.6 What this suite cannot catch

The collector tests run on hand-made records shaped like the UTD Calendar API, so they cannot catch the source sites changing format. If UTD renames a field such as `localist_url` or `event_instances`, or Nebula Labs changes its markup, all 14 collector tests still pass while the live job returns events with missing fields, or none at all, which is risk R1 from P1. The one safeguard, in `run.js`, treats 0 events from a source as a failure and keeps the last good data, but `run.js` has 0% coverage and no test, so even that behaviour is unchecked, and a format change that returns some malformed events rather than none would slip past it. T4 shows the same limit: it passed while the collector still produced duplicate ids, because I only tested showings on different days, and Austin's test on the real `events.json` found the collision. The expected values in T1–T4 come from my reading of the API shape, so a misreading (for example that `start` is already campus-local time, which T2 assumes) is built into both the code and the oracle. The filter tests check the filter functions only; the filter controls on the page were still a "Coming soon" placeholder, so nothing tests that a student can actually pick a tag or organizer and see the list change (FR-02, FR-08 as users meet them). The remaining NONE rows in §4.2 are also untested: the two-hour freshness limit (QR-03, which needs the real hourly job) and load time (QR-01, QR-02, which need a browser). Last, a design flaw would pass: the hourly refresh could be too slow for last-minute events, and the code would implement it faithfully.

### 8 Individual evidence (Jaiom Rola)

I wrote the UTD Calendar collector (`scripts/collect/utd.js`), the last-good-data and duplicate-removal step (`scripts/collect/merge.js`), the collector runner (`scripts/collect/run.js`), the 14 collector tests in `tests/unit/collector.test.ts`, the 10 filter tests in `tests/unit/filter.test.ts`, and report sections 4.1–4.6, 8, 9 and Appendix B. A grader can verify this in commits c925f6c (PR #19), 96a0f85 (PR #24) and 10f8d4f (PR [PR# after opening]) at https://github.com/AO2-Git/whoosh-events. One thing I got wrong and fixed: my event ids were built from the event id and the date, so an event with several showings on the same day got duplicate ids. My test T4 passed because it only used different days; Austin's T-HJ4 failed on the real `events.json` and showed it. I changed the id to use the showing's own id (commit 10f8d4f) and added T24. I also first tried to report a mutation score, but the tool I used marked every mutant as surviving, so I dropped that number rather than report it.

### 9 AI-use log (Jaiom's row)

| Member | Tool and version | What it was used for | How the output was verified |
|---|---|---|---|
| Jaiom Rola | Claude Code (Sonnet 5.5), Dec 2026 | Read the P3 template and the P2 plan; wrote `utd.js`, `merge.js`, `run.js`, `collector.test.ts` and `filter.test.ts`; drafted the §4 text and §8–9 | Ran `npm test` (41 pass in 6 files), `npm run build`, and `npm run collect` against the live UTD API (323 events); checked each test's expected value against the requirement text, not against the code's output; read every line and can explain it |

P2 already logged one Claude row for ADR-02 (P2 §10.5); this row is consistent with it.

### Appendix B — Clean-clone build transcript (procedure; paste the real session here)

1. Use a machine that is not the development machine, in an empty directory, with Node 22.12 or newer (or Node 24).
2. Follow §3.1 exactly (it is already in the shared doc), with nothing from memory:
   ```
   git clone https://github.com/AO2-Git/whoosh-events.git
   cd whoosh-events
   npm ci
   npm test
   npm run dev
   ```
3. Paste the whole terminal session, including any errors and what fixed them.
4. Write name, machine and date into §3.1 "Verified by".
5. Open the dev link and confirm the event list renders.

**[Independent transcript: not yet run]** Still needed: a teammate who did not write §3.1, on a different machine.

**Dry run (NOT the required independent run).** Run on Dec 10, 2026 by Jaiom's Claude Code session on the development machine (macOS, Node v20.20.0, npm 10.8.2), in an empty scratch directory, from a plain clone of `main` at `47f1d52` (after PR #25 merged `preproduction` into `main`). It does not satisfy Appendix B and must not be presented as if a teammate ran it. It did find real problems:

1. **`npm test` failed on `main`.** Austin's T-HJ4 failed because `public/data/events.json` had duplicate ids (for example `utd-calendar-54603633191656-2026-12-15` four times). The cause was my id scheme (event id plus date). I fixed it (commit 10f8d4f, test T24); a fresh `npm run collect` then gave 353 events with no duplicate ids and all 41 tests pass. Until the fix is merged to `main` and the hourly job rewrites `events.json`, `npm test` on a clean clone of `main` fails.
2. **On Node 20 the failure also crashed Vitest's own report** (`TypeError: Map.groupBy is not a function`), so the error message is hidden. §3.1 requires Node 22.12+ or 24; Node 20 also prints `EBADENGINE` warnings and the tests only report cleanly when they pass.
3. `npm ci` ends with an `npm audit` notice of 4 moderate vulnerabilities, all from `cheerio` through `css-what`; `npm audit fix --force` would downgrade cheerio to 0.22.0, so we did not run it.

Output trimmed where marked.

```
$ node -v && npm -v
v20.20.0
10.8.2
$ git clone https://github.com/AO2-Git/whoosh-events.git
Cloning into 'whoosh-events'...
$ git log --oneline -1
47f1d52 Merge pull request #25 from AO2-Git/preproduction
$ npm ci
npm warn EBADENGINE Unsupported engine { package: 'vitest@5.1.2', required: { node: '^22.12.0 || ^24.0.0 || >=26.0.0' }, current: { node: 'v20.20.0' } }
...
$ npm test
 RUN  v5.1.2
 ❯ tests/unit/hourlyJob.test.ts (4 tests | 1 failed)
     × T-HJ4: every event has the fields the website reads, in the right format
 Failed Tests 1
 Unhandled Error
 TypeError: Map.groupBy is not a function or its return value is not iterable
 ❯ MinimalReporter.printTaskErrors node_modules/vitest/dist/chunks/cli-api.js
$ npm run build
✓ built in 491ms
$ npm run dev   (started in background, then fetched)
  VITE v7.3.7  ready in 109 ms
  ➜  Local:   http://localhost:5173/
$ curl -s http://localhost:5173/data/events.json | jq '.events|length'
292
```

After the fix (run in the repo on branch `p3/jaiom-id-fix`, not a clean clone):
```
$ npm run collect
Wrote 353 events          (0 duplicate ids)
$ npm test
 Test Files  6 passed (6)
      Tests  41 passed (41)
```

Not checked in the dry run: that the event list renders in a browser (only that the page and `events.json` are served).

---

## C. Facts to have ready for the demo

- **UTD collector:** calls `calendar.utdallas.edu/api/2/events` (60-day window, 100 per page, up to 10 pages). One API event with several dates becomes one event per date, with the id `utd-calendar-<id>-<date>`. `start` already carries the campus offset, so slicing it keeps local time; all-day events get `time: ""`.
- **Fallback (QR-06):** a source that throws or returns 0 events keeps its events from the last file. Sources with no collector keep theirs too. If every source fails, `lastUpdated` does not move.
- **Dedupe (FR-03):** same lowercased title, date and time means the same event; the first one wins.
- **Why 0 events counts as failure:** a site that answers but returns nothing is the likeliest sign of a format change.
- **Filters (`src/lib/filter.ts`, Atharva's):** `filterEventsByTag` and `filterEventsByOrganizer` return everything when the choice is `""` or `"All"`, otherwise only exact matches (events with no tags or no organizer never match); `filterEvents` applies both; `getUniqueOrganizers` builds the dropdown (`All` first, blanks skipped). My 10 tests cover these. The `Filters.tsx` component that should call them was still a placeholder.
- **Known weak spots:** `run.js` untested; tag mapping is a guess from UTD topic names; filter controls not on the page; Nebula collector not built (its 19 events are stale); `lastUpdated` does not advance when events are unchanged (the workflow compares events only).
- **Zod:** planned in the README, not in `package.json`; Atharva's §5 should show it as not implemented.
- **Repo name:** the cover table uses `AO2-Git/whoosh-events`; the local folder is `CS3354-Team05-Project`. They match (PR #19 is on `AO2-Git/whoosh-events`).
- **Demo share:** see the 2-minute script in the chat history; say "24 tests across collector and filter, 76% coverage", and mention the duplicate-id bug Austin's test found.

---

## D. Handoff: everything a fresh session needs to know

This section is written so someone (or a Claude session in the browser) with only this file and the repo can continue. Facts are as of Dec 10, 2026.

### D1. Who and what
- Project: **Whoosh Events**, Team 05, CS3354 (UTD), section .003. Repo: https://github.com/AO2-Git/whoosh-events (local clone folder is `CS3354-Team05-Project`).
- Jaiom Rola, net ID jmr230006. Team: Austin Ou Yang, Habib Mashhood, Jaiom Rola, Ahmed Fouad, Atharva Thombare, Sinan Can Demir.
- Deliverable: P3 final report (one PDF on Canvas; template "Team 05 – P3 Final Report (WORKING DOC).pdf"). Template says due **Wed Dec 9, 2026, 11:59 PM Central**; late work not accepted. Demo Dec 9, 1:00–1:12 PM, ECSS 2.306. Today is after that: check whether it was submitted or extended.
- Grading: 100 points; Jaiom's sections feed "Testing and quality evidence" (20) and the individual criterion (20, not averaged).

### D2. Jaiom's sections in the P3 template
§0.2 (own row), §4.1, §4.2, §4.3 (own rows), §4.4, §4.5, §4.6, §8 (own paragraph, own words), §9 (own row), Appendix B (clean-clone transcript). From the P2 plan: UTD collector, switch to the UTD data link, automated tests. Everything for these is in section B above, ready to paste. Rules: every oracle names a source (FR/QR/ADR/use-case step); every §4.2 row has a test ID or NONE; §4.6 names a specific defect class; no credentials or personal data.

### D3. Repo state
- Branches: feature PRs go to `preproduction`; `preproduction` is merged to `main` in batches (PR #20 on Dec 7). `main` also gets bot commits `chore(data): hourly events update` from the GitHub Action `.github/workflows/collect.yml` (checks out `main`, runs `npm run collect`, commits `public/data/events.json` only if events changed).
- Merged PRs: #16 setup (Austin), #17 event details/copy link/.ics (Sinan), #18 hourly job (Austin), #19 UTD collector, fallback, collector tests (Jaiom, merge commit `fbe08fa`, code commit `c925f6c`), #20 preproduction to main, #21 filter logic (Atharva, `641a5c5`), #22 event list, load more, host page (Ahmed). Open: #23 (Austin, hourly job tests), **#24 (Jaiom, filter tests + this file)**.
- Jaiom's files: `scripts/collect/utd.js`, `scripts/collect/merge.js`, `scripts/collect/run.js`, `tests/unit/collector.test.ts` (13 tests), `tests/unit/filter.test.ts` (10 tests), `docs/p3/sections/jaiom.md`.
- Not built / placeholder: `scripts/collect/nebula.js` is empty (Habib; the 19 Nebula events in `events.json` are old and never refresh); `src/components/Filters.tsx` is a "Coming soon" placeholder (Atharva), so filter logic in `src/lib/filter.ts` is tested but not on the page; no Zod in `package.json` although the README plans it.
- Local-only leftovers: branch `p3/jaiom-collector-tests` has 4 unpushed doc commits, all superseded by #24. Nothing else is unpushed.

### D4. Numbers (copy these exactly)
- My tests: **24 written, 24 passing, 0 failing**: collector 14 (T1–T8, T13–T17, T24), filter 10 (T9–T12, T18–T23).
- Whole suite with the id fix on `main` (`47f1d52`): **41 tests in 6 files, all passing** (mine 24, Sinan 4: `ics.test.ts` 2 + `share.test.ts` 2, Ahmed 9: `eventList.test.ts` T-EL1–T-EL9, Austin 4: `hourlyJob.test.ts` T-HJ1–T-HJ4). Without the fix, T-HJ4 fails on `main` because of duplicate ids in `events.json`.
- Coverage over my four files (`utd.js`, `merge.js`, `run.js`, `filter.ts`; command in §4.5): **76.47% statements and lines, 85.71% branches, 80.76% functions**. `utd.js` 97.14% statements, 100% lines, 87.87% branches; `run.js` 0%; `merge.js` and `filter.ts` appear as fully covered. (Austin's `changed.js` is left out because his tests cover it.)
- Collector only (before filter tests): 71.01% statements, 69.23% lines, 79.48% branches.
- Assertions: 37 `expect` calls across 24 tests (collector 21, filter 16); 0 tests with no assertion; 0 that only assert nothing threw.
- Mutation score: not available. Stryker (`@stryker-mutator/core` + `vitest-runner`, Vitest 5.1.2) ran but reported every mutant as surviving, even `return []`, so it was not detecting failures; the result was discarded.
- Live checks: `npm run collect` on Dec 7 returned 323 UTD events; after the id fix on Dec 10 it returned 353 events with 0 duplicate ids; the committed hourly `events.json` before the fix had 292 events (273 UTD, 19 Nebula) with duplicate ids.
- Build: `npm run build` succeeds. Node used here: v20.20.0 (the template says 22.12+ or 24; it also worked on 20).

### D5. Commands
```
npm ci                 # install
npm test               # Vitest, all suites
npm run coverage       # coverage report
npm run build          # tsc -b && vite build
npm run collect        # runs scripts/collect/run.js (writes public/data/events.json)
npm run dev            # local site
npx vitest run --coverage --coverage.include='scripts/collect/**' --coverage.include='src/lib/filter.ts' tests/unit/collector.test.ts tests/unit/filter.test.ts
```

### D6. How the code works (for demo questions)
- `utd.js`: GET `https://calendar.utdallas.edu/api/2/events?days=60&pp=100&page=N`, up to 10 pages; throws on HTTP error. `normalizeUtdEvent` gives one event per date, id `utd-calendar-<id>-<date>`, `time` is the local start (`HH:MM`; `""` for all-day), location is `location_name, address`, organizer is the first department, tags come from `TAG_MAP` (UTD topic names mapped to our 7 tags; unknown topics give none; the map is my guess), description from `description_text`. Records without a title or link are skipped.
- `merge.js`: `mergeSources(previous, results)`: a failed source keeps its events from the previous file (QR-06); sources with no collector keep theirs; `dedupe` drops later events with the same lowercased title, date and time (FR-03).
- `run.js`: runs the collectors; a source that throws or returns 0 events counts as failed; writes events sorted by date and time; `lastUpdated` only moves if at least one source succeeded. Untested (0% coverage).
- `filter.ts` (Atharva): `filterEventsByTag`, `filterEventsByOrganizer` (`""` or `"All"` means no filter; exact match otherwise; events with no tags or organizer never match), `filterEvents` (both), `getUniqueOrganizers` (`All` first, blanks skipped).
- Oracles: all expected values were written from the requirement text and hand-made records. P2 requirements used: FR-01, FR-02, FR-03, FR-05, FR-07, FR-08, FR-10, FR-11, QR-04, QR-06, ADR-02; tags list is P2 §1.3 (Social, Academic, Career, Arts & Culture, Sports & Recreation, Service & Volunteering, Cultural).

### D7. Honest limitations to repeat if asked
`run.js` untested; tag mapping is a guess; format changes at the sources would not be caught by the unit tests; the filter page controls and Nebula collector are not built; collector (due Nov 20) and tests (due Dec 2) were late (finished Dec 7); no mutation score; QR-01, QR-02, QR-03 are not tested.

### D8. What Jaiom still has to do individually
1. Get PR #24 merged by someone else; then optionally swap `96a0f85` for the merge hash in §0.2 and §8.
2. Re-paste §0.2, 4.1–4.6, 8, 9, Appendix B from section B into the shared report; delete the owner/instruction boxes for those sections.
3. Check the report numbers against `main` at submission time (suite counts change if teammates merge more tests; update only the whole-suite figure in §4.4).
4. Appendix B: a teammate who did not write §3.1 follows it on another machine (plain `git clone` of `main`), pastes the full session including failures; fill "Verified by" in §3.1. If nobody can, say so; do not invent a transcript.
5. Tell Habib (§3.3, §4.7): API instead of scraping; collector and tests late; `nebula.js` empty so Nebula data is stale. Tell Atharva (§2.1, §5.1): `Filters.tsx` placeholder; no Zod.
6. Re-read §8 and §9 so they are true and in your own words; keep the §9 row only if you can explain every line.
7. Demo: practise a 2-minute share (collector, fallback, tests, what tests cannot catch); expect questions on any part.

---

## E. Check of the uploaded report (Dec 10, 16:13 version) against this file

Compared `Team 05 – P3 Final Report (WORKING DOC).pdf` with section B above.

**Matches:** §0.2 row, §4.1, §4.2, §4.3 (T1–T23), §4.4, §4.5, §4.6 and §8 are in the report and agree with this file (except the points below). §9 row is in.

**Fix in the report before submitting**
1. **Suite count is out of date.** §4.4 says "36 tests in 5 files" and §9 says "36 pass in 5 files". Austin's #23 is merged, so once #24 merges the suite is **40 tests in 6 files** (mine 23, Sinan 4, Ahmed 9, Austin 4). Change both to 40 in 6 (text updated in section B above).
2. **Appendix B** still says "[Transcript: not yet run]" and does not show the labelled dry run that is in this file. Either paste the dry-run block (keep its "NOT the required independent run" label) or leave the line, but the independent transcript is still missing.
3. **Blue instruction boxes are still there** for your sections (the `► Owner: Jaiom (delete this line...)` lines and the grey instruction paragraphs under §4.1–4.6, §8, §9, Appendix B). The checklist says every one must be deleted.
4. **The ID column in §4.3 is too narrow:** `T10`–`T23` wrap onto two lines (`T1` / `0`). Widen that column so IDs read correctly.
5. **§4.3 only has your rows.** The template says everyone adds a row per test. Sinan (T-SD1–4), Ahmed (T-EL1–T-EL9) and Austin (T-HJ1–T-HJ4) still need to add theirs; their tests are in the repo.

**Not yours, still blank in the uploaded report** (tell the owners): §0.2 rows for Habib, Ahmed, Atharva and Sinan; §0.4 (Sinan); §1 (Ahmed); §2.1, 2.2, 5.1, 5.2 (Atharva); §3.1 "Verified by" (Austin plus the verifier); §3.2, 3.3, 4.7, 6 (Habib); §7 (Sinan); §8 and §9 rows for Habib, Ahmed, Atharva, Sinan. §3.3 must mention the UTD API switch; §4.7 should list Nebula stale and `run.js` untested.

**Deadline:** the template says Dec 9, 11:59 PM, and the report is still unfinished on Dec 10. Confirm the status with the team.

---

## G. New since PR #25 merged (Dec 10): defect found and fix in progress

- **Defect:** on a clean clone of `main` (`47f1d52`), `npm test` fails: Austin's T-HJ4 reports duplicate ids in `public/data/events.json`. My collector's id was `utd-calendar-<event id>-<date>`, so one event with several showings on one day collided.
- **Fix:** commit `10f8d4f` on branch `p3/jaiom-id-fix-pre` (from `preproduction`): id now uses the showing's own id; new test T24; `events.json` regenerated (353 events, 0 duplicates). Suite 41/41, build OK.
- **Not yet done:** push and open a PR (feature PRs go to `preproduction`; then another `preproduction` to `main` merge, otherwise the hourly job on `main` keeps the old collector). Replace `[PR# after opening]` in §0.2 and §8 once the PR exists.
- **Report text updated for this:** §0.2, §4.2 (id row), §4.3 (T24), §4.4 (24 tests, 41 suite, defect found), §4.5, §4.6, §8 (new "got wrong and fixed"), §9 (41), Appendix B (dry run showing the failure).
- **Tell the team:** Austin's test caught a real bug in the data; until the fix reaches `main` and the hourly job reruns, `npm test` on `main` fails, which affects the Appendix B clean-clone run and the video.
