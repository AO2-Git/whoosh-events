# P3 — Jaiom Rola: tasks and draft answers

Source: `Team 05 – P3 Final Report (WORKING DOC).pdf` (Downloads) and the P2 §10.2 plan to P3.
Deadline for section text: **Tue Dec 8, 6 PM**. Report due Wed Dec 9, 11:59 PM. Demo Dec 9, 1:00–1:12 PM, ECSS 2.306.
Seker does not accept Google Docs history, so this file must be committed as `docs/p3/sections/jaiom.md` in a PR a partner merges.

Based on commit c925f6c. Anything still marked **[FILL]** needs something that does not exist yet (filter tests, PR number, Appendix B run). Do not invent it.

---

## 1. Checklist: everything Jaiom owns

| # | Item | Where | Status |
|---|------|-------|--------|
| 1 | UTD Calendar collector (`scripts/collect/utd.js`), FR-05 for UTD. Plan date Nov 20, **late; the file is an empty stub on `p3/austin-hourly-job`** | code | TODO |
| 2 | Switch to the UTD data link (API). Habib records it in §3.3, so tell Habib the facts | code + §3.3 | TODO |
| 3 | Automated tests: collector and filter tests pass (plan date Dec 2, **late**) | `tests/unit/` | TODO |
| 4 | §0.2 own row: artifacts, commit IDs, PR numbers | report | TODO |
| 5 | §4.1 What we chose to test (3–4 rows) | report | drafted below |
| 6 | §4.2 Partitions and boundaries, with NONE rows | report | drafted below |
| 7 | §4.3 One row per test Jaiom wrote, oracle source named | report | drafted below |
| 8 | §4.4 Results (written/passing/failing, how run, flaky, defects found) | report | needs run |
| 9 | §4.5 Two numbers: coverage + mutation score or no-assertion count | report | needs run |
| 10 | §4.6 What the suite cannot catch (one specific paragraph) | report | drafted below |
| 11 | §8 Own individual-evidence paragraph, own words | report | draft below |
| 12 | §9 Own AI-use log row | report | draft below |
| 13 | Appendix B clean-clone transcript: follow Austin's §3.1 steps on a machine that is not the dev machine, paste the session, include failures | report | TODO (last) |
| 14 | Commit this file via PR; a partner merges it | GitHub | TODO |
| 15 | Be able to answer questions on any part of the system at the demo | demo | prep |

Also for context (not Jaiom's): Austin owns §0.1, 0.3, 3.1, Appendix A and C. Habib owns §3.2, 3.3, 4.7, 6. Atharva owns §2.1, 2.2, 5.1, 5.2. Sinan owns §0.4, 7, collects §9. Ahmed owns §1.

Rules that decide marks:
- Every oracle must name a source: a numbered FR or QR, an ADR, or a numbered step of a use-case realization. "Expected: true", "matches current behaviour" and values read off a run do not count.
- Every §4.2 row ends in a test ID or the word NONE. A table with no NONE rows is marked as incomplete analysis.
- §4.6 must name a specific defect class.
- No credentials or real personal data anywhere.
- Name artifacts and commits in §0.2, never "worked on testing".
- Claims are checked against the repo at the deadline. A false claim is an integrity matter.

---

## 2. Development plan (do before writing results)

Current state on `origin/p3/austin-hourly-job`: `scripts/collect/{utd,nebula,run}.js`, `src/lib/filter.ts` and `src/lib/ics.ts` exist as empty stubs; `npm test` (Vitest) and `npm run collect` are wired up. Sinan's branch has real `ics.ts`, `share.ts` and unit tests. Check which PRs merged before starting, to avoid duplicate work.

1. **Branch** from latest `main` (after #17/#18 merge): `p3/jaiom-collector-tests`.
2. **`scripts/collect/utd.js`**: fetch the UTD Calendar API (`https://calendar.utdallas.edu/api/2/events`, HTTP 200 in S-01), map to the `EventItem` type in `src/types.ts`, give stable IDs, respect robots.txt. Export pure functions (`normalizeUtdEvent`, `dedupe`) separately from the network call so they are testable without the network.
3. **`run.js`**: merge UTD + Nebula; if a source fails, keep that source's events from the previous `events.json` (QR-06); write `lastUpdated`.
4. **`src/lib/filter.ts`** is Atharva's. Write tests against its interface once it merges. Do not write the implementation.
5. **Tests** in `tests/unit/collector.test.ts` and `tests/unit/filter.test.ts` (see §4.3). Write oracles from the requirement text first, then run.
6. `npm test`, `npm run coverage`, `npm run build`.
7. Mutation score: try `npx stryker run` with the Vitest runner. If it does not work, report the no-assertion count honestly (§4.5).
8. PR, partner merges. Then fill §4.4/4.5 from the real run.
9. Appendix B last, on another machine, after Austin's §3.1 steps are final.

---

## 3. Draft sections (copy into the report)

### 0.2 Contribution row (fill commit IDs/PR numbers after merge)

| Member | What produced | Evidence | Verifiable at |
|---|---|---|---|
| Jaiom Rola | `scripts/collect/utd.js` (UTD Calendar collector using the calendar API), `scripts/collect/merge.js` (last-good-data fallback, dedupe), `scripts/collect/run.js`; `tests/unit/collector.test.ts` (13 tests); report §4.1–4.6, §8, §9, Appendix B | Commit: c925f6c (branch `p3/jaiom-collector-tests`); PR: not opened yet | https://github.com/AO2-Git/whoosh-events |

### 4.1 What we chose to test, and why

| What could go wrong | How bad would it be | What we did about it |
|---|---|---|
| A collector maps source fields wrongly (wrong date, missing title), so events show wrong data (QR-04, FR-05) | High. Students plan around wrong times; QR-04 is MUST | Unit tests on normalization with fixed input samples from S-01, checking title, date, time, location, source against the source record |
| One source is down during the hourly run and its events vanish from the list (QR-06, ADR-02) | High. Half the list disappears with no error shown | Test the merge step with one source failing; assert the last good events remain |
| The same event from both sources shows twice, or two different events are merged (FR-03) | Medium. Clutter, or a lost event | Dedupe tests: same title+date+time merges; same title on different dates does not |
| A filter shows the wrong events or misses matching ones (FR-02, FR-08) | High. FR-02 is MUST and is the main way users find events | **Not tested.** `src/lib/filter.ts` was empty when this was written, so no filter tests exist (T9–T12 are planned oracles only). Listed here because it is a real risk we did not cover; see §4.2 NONE rows and §4.7 |

### 4.2 Partitions and boundaries

Test IDs match §4.3 below. Rows marked NONE are untested on purpose or by lack of time; keep them honest.

| Input | Classes the spec distinguishes | Boundary values | Test ID, or NONE |
|---|---|---|---|
| Source availability (QR-06) | both up · one down · both down | one down; both down | T5 (one down) · T6 (both down) |
| Event time field (FR-07) | time given · time blank ("Not listed") | `""` | T2 · T3 |
| Event location/organizer (FR-07) | present · null | `null` | T3 · NONE for organizer null |
| Duplicate detection (FR-03) | same event on both sources · different events, same title · different date | same title, dates one day apart | T7 · T8 · NONE for time differing by one minute |
| Tag filter (FR-02) | tag with matches · tag with no matches · event with no tags · multiple tags | 0 matches; 1 match | NONE (`src/lib/filter.ts` is empty at c925f6c) |
| Organizer filter (FR-08) | organizer with matches · organizer not present · organizer null | null organizer | NONE (same reason) |
| Upcoming only (FR-01/05) | event today · event yesterday · event tomorrow | today 00:00 vs 23:59 | NONE (needs a fixed clock) |
| Page size (FR-11) | ≤20 events · 21–40 · >40 | 20, 21, 40, 41 | NONE (UI test; no component tests planned) |
| Freshness of data (QR-03) | refreshed within 2h · older | 2h00 / 2h01 | NONE (needs live job; cannot test in unit tests) |
| Page load time (QR-01/02) | ≤3s · >3s | 3.0s | NONE (manual DevTools measurement, not automated) |

### 4.3 Test inventory (Jaiom's rows)

Oracle sources are the numbered requirements in P2 §3.1/3.2. IDs may shift once teammates add rows; renumber with the team. **Result** stays blank until run.

| ID | What it exercises | Oracle: expected result | Source of oracle | Result |
|---|---|---|---|---|
| T1 | UTD normalize, full record | Output has title, date `YYYY-MM-DD`, time, location, source `UTD Calendar`, sourceUrl equal to the input record's values | FR-05, FR-07, QR-04 | Pass (Dec 7) |
| T2 | UTD normalize, time given | `time` equals the start time on the source record, `HH:MM` | FR-07, QR-04 | Pass (Dec 7) |
| T3 | UTD normalize, blank time/location | `time === ""`, `location === null`; event is still kept, not dropped | FR-07 ("Not listed" when blank) | Pass (Dec 7) |
| T4 | Stable IDs | Same input twice gives the same `id`; two different events give different `id`s | P2 README (stable IDs for dedupe and links), FR-10 | Pass (Dec 7) |
| T5 | Merge, one source fails | Every event from the failed source in the previous file is still in the output; other source is updated | QR-06 | Pass (Dec 7) |
| T6 | Merge, both sources fail | Output equals the previous file; no throw; `lastUpdated` not advanced | QR-06 | Pass (Dec 7) |
| T7 | Dedupe, same event on both sources | Appears exactly once | FR-03 | Pass (Dec 7) |
| T8 | Dedupe, same title, different dates | Both kept (2 events) | FR-03 (only the *same* event merges) | Pass (Dec 7) |
| T9 | Filter by tag with matches | Every returned event contains the tag; count equals the number of input events containing it | FR-02 | Not written (filter.ts empty at c925f6c) |
| T10 | Filter by tag/organizer with no match | Empty list, no throw | FR-02, FR-08 | Not written (filter.ts empty at c925f6c) |
| T11 | Filter, event with no `tags` | Not returned for any tag; no throw | FR-02 | Not written (filter.ts empty at c925f6c) |
| T12 | Filter by organizer | Every returned event has that organizer; none missing | FR-08 | Not written (filter.ts empty at c925f6c) |
| T13 | UTD tag mapping | Only the 7 P2 §1.3 tag names appear; an unknown topic gives no tags | P2 §1.3, FR-02 | Pass (Dec 7) |
| T14 | UTD record with no title or link | Skipped, not guessed | QR-04 | Pass (Dec 7) |
| T15 | Dedupe, same title/date, times 1 min apart | Two events kept | FR-03 | Pass (Dec 7) |
| T16 | UTD HTTP 503 | Collector throws so the fallback runs | QR-06 | Pass (Dec 7) |
| T17 | UTD pagination | Follows `next_page` until none; both pages' events returned | FR-05 | Pass (Dec 7) |

Oracle rule for writing these: derive expected values from the requirement and from the source record by hand, never by printing the function's output and pasting it back in.

### 4.4 Results (state at commit c925f6c)

- **Tests written / passing / failing:** 13 / 13 / 0 in `tests/unit/collector.test.ts` (T1–T8, T13–T17). T9–T12 (filters) were not written, because `src/lib/filter.ts` is empty at this commit. Whole-suite figure after rebasing onto `preproduction` (PRs #17 and #18 merged): `npm test` reported 3 files, 17 tests, all passing (my 13 plus Sinan's 4 in `ics.test.ts` and `share.test.ts`).
- **How the suite is run:** `npm ci`, then `npm test` (Vitest). `npm run coverage` for the report. No network: the collector tests use hand-written records and a fake `fetch`.
- **Flaky tests:** none seen. Each test is deterministic, with no clock, network or randomness. I only ran the suite a few times, not hundreds.
- **Defects the tests actually found:** none. The 13 tests passed on the first run, so they did not find a bug. A defect found while building, not by a test: `mergeSources` first dropped events from a source that has no collector yet (Nebula is still an empty file), which would have deleted the Nebula events on the first run. T5/T6 do not cover that case.
- **Live check, not a test:** `npm run collect` against the real UTD API returned 323 events.

### 4.5 Two numbers, not one

Coverage was measured over `scripts/collect/**` only (`vitest run --coverage --coverage.include='scripts/collect/**'`).

| Measure | Value | What it does and does not tell a reader |
|---|---|---|
| Statement/line coverage | 71.01% statements, 69.23% lines | Shows which lines ran, not that they were checked. `run.js` is at 0% because nothing tests it; `utd.js` is at 100% lines and `merge.js` is fully covered |
| Branch coverage | 79.48% | Both sides of most `if`s in `utd.js` and `merge.js` were taken; branches in `run.js` (the 0-events check, the all-failed check) were not |
| Mutation score, or tests with no assertion | Mutation not run. 0 of 13 tests have no assertion; 0 only assert that nothing threw (19 `expect` calls over 13 tests) | Shows every test checks a value. It does not show the checks would catch a wrong implementation; that is what a mutation run would tell us |
| One-sentence reading | | 71% line coverage says how much collector code the tests run, and 0 assertion-free tests says each one checks something, but neither tells us the checks are strong enough to fail on a wrong implementation, or that the sources still look like our samples. |

### 4.6 What this suite cannot catch

The collector tests run on hand-written records shaped like the UTD Calendar API, so they cannot catch the source sites changing format. If UTD renames a field such as `localist_url` or `event_instances`, or Nebula Labs changes its markup, all 13 tests still pass while the live job returns events with missing fields or none at all, which is risk R1 from P1. The one safeguard, in `run.js`, treats 0 events from a source as a failure and keeps the last good data, but `run.js` has 0% coverage and no test, so even that behaviour is unchecked; and a format change that returns some malformed events rather than none would slip past it. The expected values in T1–T4 were written by hand from my reading of the API shape, so a misreading (for example that `start` is already campus-local time, which T2 assumes) is built into both the code and the oracle. The same gap covers every NONE row in §4.2: there is no test of filtering (FR-02, FR-08, because `filter.ts` was empty), of page size and loading more events (FR-01, FR-11), of the two-hour freshness limit (QR-03, which needs the real hourly job), or of load time (QR-01, QR-02, which needs a browser). Last, a design flaw would pass: the hourly refresh could be too slow for last-minute events, and the code would implement it faithfully.

### 8 Individual evidence (draft, rewrite in your own words and fix the bracketed parts)

Jaiom Rola: I wrote the UTD Calendar collector (`scripts/collect/utd.js`), the last-good-data and duplicate-removal step (`scripts/collect/merge.js`), the collector runner (`scripts/collect/run.js`), the 13 collector tests in `tests/unit/collector.test.ts`, and report sections 4.1–4.6, 8, 9 and Appendix B. A grader can verify this in commit c925f6c on branch `p3/jaiom-collector-tests` at https://github.com/AO2-Git/whoosh-events (PR number to be added once opened). I did not write filter tests, because `src/lib/filter.ts` was still empty. One thing I got wrong and fixed: my first `mergeSources` kept only events from sources that had a result, so with the Nebula collector still missing, the first run would have deleted all Nebula events. I changed it to keep the previous events of any source with no collector. *(Rewrite in your own words; confirm this is what happened before submitting.)*

### 9 AI-use log (draft; must match what you really did and the commit history)

| Member | Tool and version | What it was used for | How the output was verified |
|---|---|---|---|
| Jaiom Rola | Claude Code (Sonnet 5.5), Dec 2026 | Read the P3 template and the P2 plan; wrote `utd.js`, `merge.js`, `run.js` and `collector.test.ts`; drafted the §4 text and this section | Ran `npm test` (13 pass), `npm run build`, and `npm run collect` against the live UTD API (323 events); checked each test's expected value against the requirement text, not against the code's output. *(Only keep this row if you can explain every line at the demo.)* |

P2 already logged one row for Claude on ADR-02 (P2 §10.5), so keep this consistent with it.

### Appendix B — Clean-clone transcript (procedure)

1. Use a machine that is not the dev machine, in an empty directory. Node 22.12+ or 24.
2. Follow Austin's §3.1 literally, nothing from memory:
   ```
   git clone https://github.com/AO2-Git/whoosh-events.git
   cd whoosh-events
   npm ci
   npm test
   npm run dev
   ```
3. Paste the whole terminal session into the report, including errors and what fixed them.
4. Record in §3.1 "Verified by": name, machine, date. Note that Austin's draft says Node 22.12 or newer; confirm that is true on your run.
5. Open the dev URL and confirm the event list renders.

---

## 4. Open questions and risks for the team

- UTD collector and automated tests are both past their P2 plan dates (Nov 20, Dec 2). Say so in §3.3/§4.7 rather than hide it; Habib owns those sections.
- Repo name in the P3 cover table is `AO2-Git/whoosh-events`; the local clone is `CS3354-Team05-Project`. Check that the remote matches.
- The release tag or commit hash on the cover is still empty (Austin).
- Plan said Zod validation; it is not in `package.json`. If someone writes it up as delivered, Atharva's §5 should show it as NOT IMPLEMENTED.

---

## 5. Progress log

- Dec 7: branch `p3/jaiom-collector-tests` (rebased onto `preproduction` after #17 and #18 merged; commits c925f6c and the docs commit). Wrote `scripts/collect/utd.js` (API-based, paginated), `merge.js` (fallback + dedupe), `run.js`; `tests/unit/collector.test.ts` (13 tests, all passing; T9–T12 filter tests not written because `src/lib/filter.ts` is empty). `npm run collect` against the live API returned 323 UTD events. Coverage over `scripts/collect`: 71% lines / 79% branches (run.js untested, 0%).
- Fixed on the way: `mergeSources` must keep events of a source that has no collector yet (Nebula is still a stub), otherwise the first run deletes them.
- TODO: filter tests once Atharva's `filter.ts` lands; Nebula collector is Habib's; mutation run; Appendix B.
- Dec 7 (later): PRs #17 (Sinan) and #18 (Austin) merged into `preproduction`; rebased this branch on top (no conflicts, not pushed). Re-ran: `npm test` 17/17 (3 files), `npm run build` OK. My collector coverage numbers are unchanged. For context, `src/lib` is only partly covered by Sinan's tests (`ics.ts` ~80% lines, `share.ts` 50%). Because `collect.yml` is now on `preproduction`, the hourly job will run `npm run collect` once that reaches `main`; until this branch merges, `run.js` is an empty file there and the job commits nothing.
- Still blocked: filter tests (filter.ts, nebula.js still empty on `preproduction`).
