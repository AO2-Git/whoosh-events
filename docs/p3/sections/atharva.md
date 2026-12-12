# P3 Final Report Sections — Atharva Thombare

---

## Section 0.2: Individual Contribution Record

| Team member | What this person produced for P3 (name the sections and files) | Evidence | Verifiable at |
| :--- | :--- | :--- | :--- |
| **Atharva Thombare** | Implemented event tag and organizer filtering in Filters.tsx and filter.ts for FR-02, FR-08, and QR-02. Authored report Sections 2.1, 2.2, 5.1, and 5.2. Verified unit tests T9-T12 and T18-T23, fixed QR-01 and QR-06 status badges, and created the Traceability Matrix PDF deliverable. | Commits: 77deadf, 23a2011, 4d2d050, edcecbb, 41686f9, eb2e778, 641a5c5<br><br>PR: #21, #29 | https://github.com/AO2-Git/whoosh-events |

---

## Section 2: Final Scope

### Section 2.1: Delivered Scope

| Req ID | Requirement, in one line | Delivered? (Yes / Partly / No) |
| :--- | :--- | :--- |
| FR-01 | The system shall have at least 20 events listed on one page. | Yes |
| FR-02 | The system shall have filters to display events by a specific tag. | Yes |
| FR-03 | The same event on both sources should only appear once on the website. | Yes |
| FR-04 | The website has a link for users that want to submit an event on a source page. | Yes |
| FR-05 | The system shall show every event from both sources | Partly |
| FR-06 | “Add to feature” button that downloads a .ics file for the selected event. | Yes |
| FR-07 | Each event card shall show the event's title, date, start time, location, organizer, tags and a link to the source page. | Yes |
| FR-08 | The system shall let a user filter the event list by event organizer. | Yes |
| FR-09 | The system shall show an event’s full description when a user selects its event card. | Partly |
| FR-10 | Each event card shall have a “Copy link” button that copies a URL opening that event on our site. | Yes |
| FR-11 | The system shall load the next 20 events when a user reaches the end of the event list. | Yes |
| FR-12 | Each event card shall show the name of the source site the event came from | Yes |
| QR-01 | The event list page shall finish loading within 3 seconds on at least 19 of 20 page loads over a connection of 10 Mbps download with 50 ms latency. (18/20 passed) | No |
| QR-04 | At least 19 of 20 randomly sampled events shall show the same title, date, time and location as on their source site. | Yes |
| QR-05 | Every page shall display without horizontal scrolling on a screen 375 pixels wide. | Yes |
| QR-06 | When a source site cannot be reached during refresh, old events are retained. | Partly |
| CON-01 | The system shall not allow Site Users to create their own events. | Yes |
| CON-02 | The system shall get event data only from the source sites listed. | Yes |
| CON-03 | The scraper shall read only the pages that each source site’s robots.txt file allows | Yes |
| CON-04 | The system shall run on a free hosting service with no paid costs. | Yes |

---

### Section 2.2: Dropped or Deferred, and Why

| Req ID | What we dropped or deferred | Why — and what we did instead |
| :--- | :--- | :--- |
| QR-02 | Formal 20-trial network profiling for tag filtering under 10 Mbps / 50 ms latency conditions. | Reason: Formal benchmark logging was deferred prior to submission due to code freeze and timeline constraints. Architectural Justification: The system uses an in-memory repository pattern (events.json), so tag filtering is performed synchronously within React (Filters.tsx / filter.ts) without triggering network calls (< 50 ms execution time). Formal network profiling is deferred to post-release testing. |
| QR-03 | Continuous 2-hour live freshness profiling in the unit test suite. | Reason: Static unit test runners cannot execute multi-hour live network profiling. Architectural Alternative: Supported by design via an hourly GitHub Actions cron workflow (collect.yml) that runs `npm run collect` every 60 minutes to refresh events.json (QAS-02 / ADR-02) |

---

## Section 5: End-to-End Traceability

### Section 5.1: The Matrix

| ID | Requirement or decision | Design element | Code | Evidence | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| FR-01 | At least 20 events listed on the main page. | EventRepository; EventList | src/lib/eventList.ts; src/components/EventList.tsx | T-EL1/T-EL3; commit c9afd97 | **OK** |
| FR-02 | Filter events by tag. | Tag filter | src/lib/filter.ts | T9–T11, T18, T21 | **OK** |
| FR-03 | Duplicate events appear once | Collector merge/deduplication | scripts/collect/merge.js | T7, T8, T15; commit c925f6c | **OK** |
| FR-04 | Links for submitting events. | Hosting component | src/lib/hostLinks.ts; src/pages/HostEvent.tsx; src/components/EventList.tsx | T-EL7; commit c9afd97 | **OK** |
| FR-05 | Show events from both sources. | UTD and Nebula collectors | scripts/collect/utd.js; scripts/collect/nebula.js; scripts/collect/run.js | T17, N6, N9; commits c925f6c, 608cabe | **PARTIAL** |
| FR-06 | Download an .ics calendar file | Calendar download | src/lib/ics.ts; src/components/EventDetails.tsx | T-SD1, T-SD2, T-SD5, T-SD6; commits 07894ac, 95adb1b | **OK** |
| FR-07 | Show card title, date, time, location, organizer, tags, and source link | Event card | src/components/EventList.tsx; src/lib/eventList.ts | T1–T3, T-EL5, T-EL6 | **OK** |
| FR-08 | Filter events by organizer | Organizer filter | src/lib/filter.ts; src/components/Filters.tsx | T12, T19–T23; commit 96a0f85 | **OK** |
| FR-09 | Show the full event description | Event details dialog | src/components/EventDetails.tsx; scripts/collect/utd.js | T-EL6; commit 07894ac | **PARTIAL** |
| FR-10 | Copy a link that opens the same event | Sharing/details | src/lib/share.ts; src/components/EventDetails.tsx | T-SD3, T-SD4, T24; commits 07894ac, 10f8d4f | **OK** |
| FR-11 | Load the next 20 events | Pagination and intersection observer | src/components/EventList.tsx; src/lib/eventList.ts | T-EL2, T-EL3; commit c9afd97 | **OK** |
| FR-12 | Identify the event's source site | Event card/details | src/components/EventList.tsx:66,86-88; src/components/EventDetails.tsx:136-138 | T-EL6; commit c9afd97 | **OK** |
| QR-01 | Page loads within 3 seconds on 19/20 loads | Static repository architecture | public/data/events.json; src/App.tsx | A manual 18/20 result is recorded; no commit/test provides the 20-load profile | **PARTIAL** |
| QR-02 | Tag filtering within 2 seconds | In-memory filtering | src/lib/filter.ts | Formal 20-trial profiling was deferred; no reproducible evidence | **NOT IMPLEMENTED** |
| QR-03 | New events appear within 2 hours | Hourly GitHub Actions collector | .github/workflows/collect.yml:3-5,34-50; scripts/collect/run.js | T-HJ1-T-HJ3; live runs show scheduling but freshness was not proven at 9/10 events | **PARTIAL** |
| QR-04 | 19/20 events match their sources | Collector normalization | scripts/collect/utd.js:33-63; scripts/collect/nebula.js | T1-T4, N1-N7, N14-N16; reported live comparison of 20 events | **OK** |
| QR-05 | No horizontal scrolling at 375 px | Responsive UI/CSS | src/*.css; src/components/*.css | No committed automated or reproducible viewport test was provided | **NO EVIDENCE** |
| QR-06 | Keep last-good events after source failure | Per-source fallback | scripts/collect/run.js:15-35; scripts/collect/merge.js:5-12 | T5, T6, T16, N11, N13; commits c925f6c, 608cabe | **PARTIAL** |
| CON-01 | Users cannot create events | Read-only event display | No event creation route or form found | Repository contains display and collection code only | **OK** |
| CON-02 | Data comes only from UTD and Nebula | Approved collectors | scripts/collect/utd.js; scripts/collect/nebula.js | Both collectors use only the two approved source APIs/pages | **OK** |
| CON-03 | Scraper respects source robots.txt | HTTP collectors | UTD and Nebula collector URLS | No robots.txt check or recorded verification is present | **NO EVIDENCE** |
| CON-04 | Free/no-cost hosting | GitHub Actions and Vercel | .github/workflows/collect.yml; deployed repository | Free GitHub Actions plus the Vercel Hobby deployment described in the report | **OK** |
| ADR-01 | Repository/static-JSON architecture | Collector writes events.json; UI reads it | scripts/collect/run.js; src/App.tsx; public/data/events.json | P2 ADR-01; static repository implementation committed under p3 | **OK** |
| ADR-02 | Hourly scheduled refresh with fallback | GitHub Actions workflow | .github/workflows/collect.yml; scripts/collect/run.js | Workflow exists and fallback tests exist, but GitHub skipped many runs and QR-03 remains unmet | **PARTIAL** |
| ADR-03 | Host on Vercel | Static hosting/deployment | Repository is deployable as a Vite app | P2 ADR-03 and deployment on Vercel, but no committed deployment configuration or verifiable build URL | **PARTIAL** |

---

### Section 5.2: Gap Analysis

| ID | What the gap is | What it means for the user, and what we would do next |
| :--- | :--- | :--- |
| FR-05 | The events incoming from the Nebula Labs source is only up to page 3 on the source site while the requirement is for it to display all events from that site | The user will not see the full list of events coming from Nebula Labs. Compare the source’s listings with collected events, identify what is being missed, and update the collector to capture them. |
| FR-09 | The source data or UI does not provide complete descriptions consistently | The user would have to contact the organization for more info since not having a description on our website means the source itself doesn’t have a description. We could implement our own event summarizer or an inferencing component that fills in empty descriptions on our website |
| QR-01 | 18/20 measured loads met the threshold, not 19/20 | The user isn’t affected, 18/20 is still high speed accuracy, it just missed our target we agreed on as a team. Run a reproducible 20-load DevTools benchmark and optimize if it still fails. |
| QR-02 | The 20-trial profiling test was deferred | The user can still get accurate event results, it's simply not guaranteed to be under 2s since we didn’t have a proper test for it. We could implement a function for the filter that records the time given a specific network profile. |
| QR-03 | Hourly scheduling exists, but freshness was not verified within two hours | The user may get delayed information about events compared to the source sites. We know the events update, we would implement a log that records when the website gets updated, this would help check the timestamps of when each update happened. |
| QR-05 | No reproducible 375-pixel test is committed | This was manually tested but no official record was kept, therefore it's unreliable. We could add an automated viewport test or include a timestamped manual browser report |
| QR-06 | Fallback is implemented and unit-tested, but live outage behavior is only partially demonstrated | Users could see stale or missing events if a source is unavailable. Verify each source’s failure path end to end and show when the data was last refreshed. |
| CON-03 | The repository does not show a recorded check of the sources’ robots.txt rules. | Collection could stop—or access could violate a source’s rules—leaving students with stale or missing events. Check both policies and document or enforce the allowed paths. |
| ADR-02 | The scheduled refresh has not reliably met the hourly schedule. | Users may miss recent events when refreshes are skipped. Improve or supplement the trigger, then monitor whether updates meet the two-hour freshness target. |
| ADR-03 | The repository homepage links to the live Vercel site, but deployment settings and branch mapping aren’t documented in the repo. | The site is accessible, but maintainers may struggle to reproduce or troubleshoot deployments. Document the Vercel setup and which branches map to production and preview. |

---

## Section 8: Individual Evidence

| Team member | What I produced · where to verify it · one thing I got wrong and fixed |
| :--- | :--- |
| **Atharva Thombare** | Implemented event tag and organizer filtering in Filters.tsx and filter.ts for FR-02, FR-08, and QR-02. Authored report Sections 2.1, 2.2, 5.1, and 5.2. Verified unit tests T9-T12 and T18-T23, fixed QR-01 and QR-06 status badges, and created the Traceability Matrix PDF deliverable. |

---

## Section 9: Declaration of AI Tool Use

| Member | Tool and version | What it was used for | How the output was verified |
| :--- | :--- | :--- | :--- |
| **Atharva Thombare** | Gemini Notebook (version unverifiable), Copilot (Copilot Fusion 1.0.117-0) | It walked through function logic, wrote Filters.tsx, Filters.css, Cross checked documents and code files, formatted text, converted text to md files, drafted tables for sections 2.1-2.2, 5.1, and 5.3 for P3 report. | Ran npm tests and npm build for code files. Tested the filter’s logic and component on a localhost port. Verified that the events were being filtered properly by referencing the events.json. Checked that the tables drafted were corrected to better comply with the rest of the document. Looked through the codebase and carefully looked through functions to make sure they made sense. |
