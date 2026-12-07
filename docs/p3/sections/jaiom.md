# P3 — Jaiom Rola: tasks and draft answers

Source: `Team 05 – P3 Final Report (WORKING DOC).pdf` (Downloads) and the P2 §10.2 plan to P3.
Deadline for section text: **Tue Dec 8, 6 PM**. Report due Wed Dec 9, 11:59 PM. Demo Dec 9, 1:00–1:12 PM, ECSS 2.306.
Seker does not accept Google Docs history, so this file must be committed as `docs/p3/sections/jaiom.md` in a PR a partner merges.

Anything marked **[FILL AFTER RUN]** needs a real number from a real run. Do not invent it.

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
| Jaiom Rola | `scripts/collect/utd.js` (UTD collector, API switch); `tests/unit/collector.test.ts`; `tests/unit/filter.test.ts`; §4.1–4.6, §8, §9, Appendix B | Commits: **[FILL]**; PRs: **[FILL]**; Sections: 4.1–4.6, 8, 9, App. B | https://github.com/AO2-Git/whoosh-events |

### 4.1 What we chose to test, and why

| What could go wrong | How bad would it be | What we did about it |
|---|---|---|
| A collector maps source fields wrongly (wrong date, missing title), so events show wrong data (QR-04, FR-05) | High. Students plan around wrong times; QR-04 is MUST | Unit tests on normalization with fixed input samples from S-01, checking title, date, time, location, source against the source record |
| One source is down during the hourly run and its events vanish from the list (QR-06, ADR-02) | High. Half the list disappears with no error shown | Test the merge step with one source failing; assert the last good events remain |
| The same event from both sources shows twice, or two different events are merged (FR-03) | Medium. Clutter, or a lost event | Dedupe tests: same title+date+time merges; same title on different dates does not |
| A filter shows the wrong events or misses matching ones (FR-02, FR-08) | High. FR-02 is MUST and is the main way users find events | Filter tests per tag and per organizer, including empty result and untagged events |

### 4.2 Partitions and boundaries

Test IDs match §4.3 below. Rows marked NONE are untested on purpose or by lack of time; keep them honest.

| Input | Classes the spec distinguishes | Boundary values | Test ID, or NONE |
|---|---|---|---|
| Source availability (QR-06) | both up · one down · both down | one down; both down | T5 (one down) · T6 (both down) |
| Event time field (FR-07) | time given · time blank ("Not listed") | `""` | T2 · T3 |
| Event location/organizer (FR-07) | present · null | `null` | T3 · NONE for organizer null |
| Duplicate detection (FR-03) | same event on both sources · different events, same title · different date | same title, dates one day apart | T7 · T8 · NONE for time differing by one minute |
| Tag filter (FR-02) | tag with matches · tag with no matches · event with no tags · multiple tags | 0 matches; 1 match | T9 · T10 · T11 · NONE for filtering by several tags at once |
| Organizer filter (FR-08) | organizer with matches · organizer not present · organizer null | null organizer | T12 · T10 · NONE |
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
| T9 | Filter by tag with matches | Every returned event contains the tag; count equals the number of input events containing it | FR-02 | [FILL] |
| T10 | Filter by tag/organizer with no match | Empty list, no throw | FR-02, FR-08 | [FILL] |
| T11 | Filter, event with no `tags` | Not returned for any tag; no throw | FR-02 | [FILL] |
| T12 | Filter by organizer | Every returned event has that organizer; none missing | FR-08 | [FILL] |
| T13 | UTD tag mapping | Only the 7 P2 §1.3 tag names appear; an unknown topic gives no tags | P2 §1.3, FR-02 | Pass (Dec 7) |
| T14 | UTD record with no title or link | Skipped, not guessed | QR-04 | Pass (Dec 7) |
| T15 | Dedupe, same title/date, times 1 min apart | Two events kept | FR-03 | Pass (Dec 7) |
| T16 | UTD HTTP 503 | Collector throws so the fallback runs | QR-06 | Pass (Dec 7) |
| T17 | UTD pagination | Follows `next_page` until none; both pages' events returned | FR-05 | Pass (Dec 7) |

Oracle rule for writing these: derive expected values from the requirement and from the source record by hand, never by printing the function's output and pasting it back in.

### 4.4 Results — [FILL AFTER RUN]

- **Tests written / passing / failing:** [FILL] / [FILL] / [FILL] (Jaiom's own; also give the whole-suite number from `npm test`)
- **How the suite is run:** `npm ci`, then `npm test` (Vitest); `npm run coverage` for the report. No network needed. Collector tests use fixed sample records, not live sites.
- **Flaky tests:** [FILL; say "none observed in N runs" only if true]. The live collector (`npm run collect`) is not part of the suite, because the sources can change or go down.
- **Defects the tests actually found:** [FILL; list real ones, e.g. date-format or timezone bugs]. If none, say none.

### 4.5 Two numbers, not one — [FILL AFTER RUN]

| Measure | Value | What it does and does not tell a reader |
|---|---|---|
| Statement/line coverage | [FILL]% | Shows which lines ran, not that they were checked. Computed over `scripts/collect` and `src/lib` only; UI components are not covered |
| Branch coverage | [FILL]% | Shows whether both sides of the `if`s were taken; most of the failure handling is branches |
| Mutation score, or tests with no assertion | [FILL] (or: [FILL] tests have no assertion; [FILL] only assert nothing threw) | Mutation score measures whether the assertions notice a changed implementation; the no-assertion count is the honest fallback if Stryker will not run |
| One-sentence reading | | "Coverage of [FILL]% says how much code the tests execute, and [mutation score / assertion count] says how many of those executions would actually notice a wrong result; neither says the sources still look like our samples." |

### 4.6 What this suite cannot catch

The suite runs against fixed sample records copied from S-01, so it cannot catch the source sites changing their HTML or API format. If UTD Calendar renames a field or Nebula Labs changes its markup, the unit tests keep passing while the live collector returns zero or malformed events, which is risk R1 from P1. The expected values in T1–T4 also come from the samples we captured, so a field we misread when capturing them (for example a timezone assumption on `date`) is built into both the code and the oracle. The same blind spot covers the NONE rows in §4.2: nothing here measures the QR-03 two-hour freshness limit or QR-01/QR-02 load time, because both need the real hourly job and a real browser. A design defect such as the 1-hour refresh being too slow for last-minute events would also be implemented faithfully and pass. Edit this paragraph to match what the final suite really does.

### 8 Individual evidence (draft, rewrite in your own words and fix the bracketed parts)

Jaiom Rola: I wrote the UTD Calendar collector (`scripts/collect/utd.js`), the collector and filter unit tests (`tests/unit/`), and report sections 4.1–4.6, 8, 9 and Appendix B. A grader can verify this in commits **[FILL]** and PRs **[FILL]** at https://github.com/AO2-Git/whoosh-events. One thing I got wrong: **[FILL with something true, e.g. a first version of a test that read its expected value from the function output; I rewrote the oracle from the requirement]**.

### 9 AI-use log (draft; must match what you really did and the commit history)

| Member | Tool and version | What it was used for | How the output was verified |
|---|---|---|---|
| Jaiom Rola | Claude Code (Sonnet 5.5), Dec 2026 | Read the P3 template, drafted this section outline, and **[FILL: helped write collector/tests, if it does]** | Ran `npm test` and `npm run build`; checked each oracle against the requirement text; read every generated line and can explain it. **[FILL]** |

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

- Dec 7: branch `p3/jaiom-collector-tests` (from `origin/p3/austin-hourly-job`). Wrote `scripts/collect/utd.js` (API-based, paginated), `merge.js` (fallback + dedupe), `run.js`; `tests/unit/collector.test.ts` (13 tests, all passing; T9–T12 filter tests still blocked because `src/lib/filter.ts` is empty). `npm run collect` against the live API returned 323 UTD events. Coverage over `scripts/collect`: 71% lines / 79% branches (run.js untested, 0%).
- Fixed on the way: `mergeSources` must keep events of a source that has no collector yet (Nebula is still a stub), otherwise the first run deletes them.
- TODO: filter tests once Atharva's `filter.ts` lands; Nebula collector is Habib's; mutation run; Appendix B.
