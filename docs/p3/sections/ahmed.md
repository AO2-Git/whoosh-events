# P3 — Ahmed Fouad: tasks and draft answers

Based on commit c9afd97 on branch `p3/ahmed-event-list`. Seker does not accept Google Docs history, so this file is the evidence for my sections. Anything marked **[FILL]** depends on work that has not merged yet. Do not invent it.

Deadline: report, `main` branch and video link, Fri Dec 11, 11:59 PM (Seker, Dec 4 announcement).

---

## 1. Checklist: everything Ahmed owns

| # | Item | Where | Status |
|---|------|-------|--------|
| 1 | Event list: first 20 upcoming events, soonest first (FR-01, UC-01 step 0) | `src/components/EventList.tsx`, `src/lib/eventList.ts` | Done, c9afd97 |
| 2 | Load the next 20 at the end of the list (FR-11), by scrolling or the "Load 20 more" button | same | Done, c9afd97 |
| 3 | Card fields: title, date, start time, location, organizer, tags, source link, "Not listed" for blanks (FR-07); source site name (FR-12) | same | Done, c9afd97 |
| 4 | "Last updated" time from `lastUpdated` (ADR-02, UC-01 step 0) | same | Done, c9afd97 |
| 5 | "How can I host an event at UTD?" page (FR-04) | `src/pages/HostEvent.tsx`, `src/lib/hostLinks.ts` | Done, c9afd97 (Nebula link: see limits) |
| 6 | Tests T-EL1 to T-EL9 | `tests/unit/eventList.test.ts` | Done, 9 of 9 pass |
| 7 | PR to `preproduction`, Atharva reviews and merges | GitHub | [FILL] PR number |
| 8 | Review Atharva's PR #21 (filters) | GitHub | TODO |
| 9 | §0.2 own row, §8 own entry, §9 own AI-use row | report | Drafted below |
| 10 | §1 Executive summary, written last | report | Drafted below, finish after §3–6 are in |
| 11 | Own 2-minute video segment, in my own voice | video | Script below |

---

## 2. Draft sections (copy into the report)

### 0.2 Contribution row

| Member | What produced | Evidence | Verifiable at |
|---|---|---|---|
| Ahmed Fouad | Event list with load-more and card fields (`src/components/EventList.tsx`, `EventList.css`, `src/lib/eventList.ts`); "How can I host an event at UTD?" page (`src/pages/HostEvent.tsx`, `src/lib/hostLinks.ts`); tests T-EL1–T-EL9 in `tests/unit/eventList.test.ts`; report §1 and the P3 team plan and working doc | Commit c9afd97 (branch `p3/ahmed-event-list`); PR [FILL] | https://github.com/AO2-Git/whoosh-events |

### Rows for §4.3 (test inventory)

Every expected value comes from the acceptance criterion in P2 §3.1 or the UC-01 main path, written before running the code.

| ID | What it exercises | Oracle: expected result | Source of oracle | Result |
|---|---|---|---|---|
| T-EL1 | First page, 45 events | 20 events shown | FR-01 ("at least 20 events listed on one page") | Pass (Dec 7) |
| T-EL2 | Reaching the end, 45 events | 40 after one load, 45 after two, no more to load after that | FR-11 ("with more than 40 upcoming events ... pass if 20 more events appear") | Pass (Dec 7) |
| T-EL3 | Page-size boundaries | 19 and 20 events: nothing more to load; 21: load more; 0 events: empty list | FR-01, FR-11 | Pass (Dec 7) |
| T-EL4 | Order | Soonest first; the input list is not changed | UC-01 step (0) ("soonest first") | Pass (Dec 7) |
| T-EL5 | Blank fields | Blank time, null location, whitespace organizer and no tags all show "Not listed" | FR-07 ("or 'Not listed' when the source site leaves a field blank") | Pass (Dec 7) |
| T-EL6 | Full card | All seven FR-07 fields equal the event's values; source name equals the event's source | FR-07, FR-12 | Pass (Dec 7) |
| T-EL7 | Host links | Exactly 2 links, one on `calendar.utdallas.edu`, one on `clubs.utdnebula.com` | FR-04 ("one link for each of the 2 source sites in 1.4") | Pass (Dec 7) |
| T-EL8 | Last updated line | A real time shows the date; null or a bad value shows "unknown" | ADR-02, UC-01 step (0) ("the time the list was last updated") | Pass (Dec 7) |
| T-EL9 | Upcoming only, fixed date 2026-12-07 | Yesterday hidden; today, tomorrow and next year kept | UC-01 step (0) ("the first 20 upcoming events") | Pass (Dec 7) |

### Changes to rows in Jaiom's §4.2

- "Page size (FR-11)": was NONE. Now T-EL1, T-EL2, T-EL3 (boundaries 19, 20, 21, 40, 45).
- "Upcoming only": was NONE (needs a fixed clock). Now T-EL9, which passes the date in, so it needs no clock. Today vs yesterday is covered; midnight is not (NONE).

### Numbers for §4.5 (my files only)

- Coverage of `src/lib/eventList.ts` and `src/lib/hostLinks.ts`: 91.7% lines, 73.3% branches. The uncovered lines are `localToday()`, which reads the real clock.
- 0 of 9 tests have no assertion (30 `expect` calls). No test only checks that nothing threw.
- `EventList.tsx` itself has no test: Vitest runs without a browser here, so scrolling to the end is checked by hand (below), not by a test.

### Checked by hand (not a test)

Dec 7, local build with the real UTD data from `npm run collect` (347 events, 333 upcoming): the page showed 20 cards, then 40 after scrolling to the end; "Showing 40 of 333 · Last updated Dec 7, 10:04 PM"; "View details" opened Sinan's dialog; both host links open.

### Limits to declare (for §1, §4.6 and §4.7)

- Nebula has no public "submit an event" form. The FR-04 link goes to `clubs.utdnebula.com/manage`, which sends you to a sign-in page first. We could not see past sign-in, so FR-04 is **Partly** met for Nebula.
- FR-07 depends on the data: only 114 of 333 upcoming events had tags in the Dec 7 run, so most cards say "Not listed" for tags.
- Events dated today stay on the list even after they end, because many events have no end time.
- No component or browser tests. A bug in `EventList.tsx` itself (for example the scroll trigger) would pass every test.

### 1 Executive summary (draft, finish last after §3–6)

**What we built, in two sentences.** Whoosh Events is a website that lists upcoming UT Dallas events from the UTD Calendar and the Nebula Labs club calendar in one place. An hourly GitHub Action collects the events into one file, and the site shows them as cards that a student can filter by tag or organizer, open, share and add to a calendar.

**What works end to end today.** [FILL after PR #20 and the rest merge to `main`] The hourly job collects about 330 upcoming UTD events from the UTD Calendar API; the site shows the first 20 soonest first, loads 20 more at the end of the list, and shows each card's seven fields or "Not listed"; a card opens a details view with a copy-link button and an .ics download; the "How can I host an event at UTD?" page links to both sources.

**What does not work, or was not built.** [FILL, check each before submitting] The Nebula collector (`scripts/collect/nebula.js`) is [empty / done]; tag and organizer filters are [in PR #21 / merged]; tags come from a guessed map of UTD topics, so most events have none; the Nebula hosting link needs a club officer sign-in; there are no browser tests.

**What we would do next.** [FILL] Finish the Nebula collector, check the tag map against UTD's real topics, and add one browser test of the main scenario.

**The single most important thing we learned.** [FILL, team decides]

### 8 Individual evidence (draft — rewrite in your own words)

Ahmed Fouad: I built the event list (`src/components/EventList.tsx`, `src/lib/eventList.ts`) with the first 20 upcoming events, loading 20 more at the end, and cards that show the seven FR-07 fields or "Not listed"; the "How can I host an event at UTD?" page (`src/pages/HostEvent.tsx`, `src/lib/hostLinks.ts`); and tests T-EL1 to T-EL9. A grader can check this in commit c9afd97, PR [FILL], at https://github.com/AO2-Git/whoosh-events. One thing I got wrong and fixed: my first list showed every event in `events.json`, including past ones. The fallback keeps old Nebula events from November, so the live page would have opened on events that had already happened. UC-01 step (0) says "upcoming events", so I added `upcomingOnly()` and test T-EL9, which passes a fixed date so it does not depend on the clock.

### 9 AI-use log row (must match what really happened)

| Member | Tool and version | What it was used for | How the output was verified |
|---|---|---|---|
| Ahmed Fouad | Claude Code (Claude Opus 5.5), Dec 2026 | Built the P3 team plan and the report working doc from the template; wrote `EventList.tsx`, `EventList.css`, `eventList.ts`, `hostLinks.ts`, `HostEvent.tsx` and `eventList.test.ts`; drafted this file | `npm test` (26 of 26 pass, also run in four time zones because one test failed in Tokyo time at first), `npm run build`, and a local run on real UTD data (20 cards, 40 after scrolling); checked every expected value against the FR text in P2 §3.1, not against the code's output; opened both host links by hand. *(Keep only if you can explain every line in the video.)* |

---

## 3. Video segment script (about 2 minutes, my own voice)

Show the running site while talking. Say it in your own words; this is a guide, not a script to read.

1. **(0:00–0:20) What I built.** "I built the event list and the How-to-host page. These cover FR-01, FR-07, FR-11, FR-12 and FR-04."
2. **(0:20–0:50) Show it.** Scroll the list. Point at one card's seven fields and one "Not listed". Scroll to the end, 20 more appear (FR-11). Point at "Last updated".
3. **(0:50–1:20) Connect to a test.** Open `tests/unit/eventList.test.ts`, T-EL2: "45 events, after one load there are 40. The 40 comes from FR-11's acceptance test, not from running my code."
4. **(1:20–1:45) What I got wrong.** The past-events bug and T-EL9.
5. **(1:45–2:00) Limit.** "The Nebula hosting link needs a club officer sign-in, because Nebula has no public form. So FR-04 is only partly met for Nebula."

---

## 4. Progress log

- Dec 7: branch `p3/ahmed-event-list` from `preproduction` (after #16–#19 merged). Commit c9afd97: event list, load more, card fields, Last updated, upcoming-only, host page, tests T-EL1–T-EL9. `npm test` 26/26 (4 files), `npm run build` OK.
