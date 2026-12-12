# P3 — Austin Ou Yang: tasks and sections

Seker does not accept Google Docs history as evidence, so this file records my report sections in the repository. The text below matches the final report.

---

## 1. Checklist: everything Austin owns

| # | Item | Where | Status |
|---|------|-------|--------|
| 1 | Setup: 41 sample events copied into `public/data/events.json`, Vitest added (`npm test`, `npm run coverage`), one placeholder file per teammate's card, `App.tsx` wired to them | commit 8b13ce7, PR #16 | Done, merged |
| 2 | Hourly job: GitHub Action that runs `npm run collect` and commits `events.json` to `main` only when the events change (ADR-02, ADR-03, QR-03) | `.github/workflows/collect.yml`, commit 207d9b6, PR #18 | Done, merged |
| 3 | Move `preproduction` into `main` | PR #20 | Done, merged by Atharva on Dec 9 |
| 4 | Evidence of the job running on `main` | Actions run 48440432008 → bot commit 6235420; Actions run 48574293982 → bot commit 21da6f5 | Done, shown in the video clip |
| 5 | Tests T-HJ1–T-HJ4: the job commits only when events change, and `events.json` matches the shared format | `scripts/collect/changed.js`, `tests/unit/hourlyJob.test.ts`, commits 24fcbba, c4d9248, PR #23 | Done, merged; in §4.3 |
| 6 | 6.3 component diagram updated to match what we built | `docs/p3/diagrams/6.3_components.png`, commits 657015a, 8cadd88, PR #30 | Done |
| 7 | Cover table, §0.1, §0.3, §3.1, Appendix A, Appendix C; own rows in §0.2, §8, §9 | report | Done, text below |
| 8 | Video clips: "the system in one picture + the hourly job" and Part 2 | `02-austin-system.mp4`, `P2-austin.mp4` | Recorded |
| 9 | Final submission: tag the final `main` commit `p3`, upload one PDF | Canvas, GitHub | Last step, Fri Dec 11 |

---

## 2. Sections (as in the report)

### Cover table

| Field | Value |
|---|---|
| Project title | Whoosh Events |
| Team number and section | Team 05, section .003 |
| Team members (name · net ID · GitHub) | Austin Ou Yang (axo240008) (AO2-Git) · Habib Mashhood (hxm240043) (hmashhood) · Jaiom Rola (jmr230006) (jaiom-rola-sp) · Ahmed Fouad (amm230041) (ahmedfouadnew) · Atharva Thombare (axt230126) (Ath-T) · Sinan Can Demir (dal715992) (sinan-can-demir) |
| Repository URL | https://github.com/AO2-Git/whoosh-events |
| Release tag or final commit hash | `p3`, the tag on the final commit of `main` |
| Demonstration slot | Wednesday, December 9, 2026, 1:00–1:12 PM, ECSS 2.306 |
| Document version | 2.0 |
| Date | 12/11/2026 |

### 0.1 Revision history

| Version | Date | Author | Summary of change |
|---|---|---|---|
| 1.0 | 11/08/2026 | Team 05 | P2 baseline |
| 2.0 | 12/11/2026 | Team 05 | P3 final |

### 0.2 Contribution row

| Team member | What this person produced for P3 | Evidence | Verifiable at |
|---|---|---|---|
| Austin Ou Yang | Generated sample events, Vitest, per-person files, App.tsx, change check script, tests for the hourly job, created collect.yml, and updated the 6.3 component diagram. Appendix C. | Commits: 8b13ce7, 207d9b6, 24fcbba, c4d9248, 657015a, bbb4c5a, 8cadd88 · PRs: #16, #18, #20, #23, #30 · Sections: cover, 0.1, 0.3, 3.1, Appendix A, Appendix C | https://github.com/AO2-Git/whoosh-events |

### 0.3 Where your evidence lives

| Field | Value |
|---|---|
| Repository URL (code, tests, diagram sources) | https://github.com/AO2-Git/whoosh-events |
| Access: public, or instructor has read access? | Public |

### 3.1 Build and run from a clean clone

| Step | Instructions |
|---|---|
| Prerequisites and versions | Git, and Node.js 22.12 or newer, or Node 24 (developed on Node 24.19 with npm 11.17), and a web browser. Windows PowerShell only: if npm fails with "running scripts is disabled on this system", run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once, or type `npm.cmd` instead of `npm`. |
| Clone | `git clone https://github.com/AO2-Git/whoosh-events.git` then `cd whoosh-events` |
| Build | `npm ci` (installs the exact versions in `package-lock.json`), then `npm run build` (type-checks the code and builds the site into `dist/`) |
| Run | `npm run dev`, then open the localhost link it gives you in a browser |
| Run the tests | `npm test` (runs the Vitest suite); `npm run coverage` (same, plus a coverage report) |
| Configuration not in the repository | N/A |
| Verified by (name, machine, date) | Jaiom Rola, MacBook (macOS 15.6.1, Apple Silicon), 12/10/2026 |

### 4.3 Test inventory (my rows)

| ID | What it exercises | Oracle — the expected result | Source of that oracle | Result |
|---|---|---|---|---|
| T-HJ1 | Hourly job change check: only `lastUpdated` differs | Not a change, so the job makes no commit | ADR-03, QR-03 | Pass |
| T-HJ2 | Hourly job change check: an event added, removed or modified | A change, so `events.json` is committed | ADR-03 | Pass |
| T-HJ3 | Hourly job change check: same events, fields in a different order | Not a change | ADR-03 | Pass |
| T-HJ4 | `events.json` format | Every event has the `EventsFile` fields: date YYYY-MM-DD, time HH:MM or empty, a valid source, and an http link, and every id is unique | Shared format in `src/types.ts` | Pass. Failed on the live data on Dec 10 (309 events, 305 unique ids); fixed in commit 10f8d4f with test T24 |

### 8 Individual evidence

| Member | What I produced · where to verify it · one thing I got wrong and fixed |
|---|---|
| Austin Ou Yang | Produced the setup/placeholder files for P3 and the hourly Github Action. When I added Vitest scripts, I accidentally pasted a second "scripts" block in package.json. I found this during a review before opening PR#16, so I removed the old one to avoid confusion. You can verify this in commit: 8b13ce7. |

### 9 AI-use log

| Member | Tool and version | What it was used for | How the output was verified |
|---|---|---|---|
| Austin Ou Yang | Claude, Dec 2026 | Created placeholder .tsx files so that App.tsx would not reject them. Collect.yml contents were generated. Generated Appendix C. Generated scripts/collect/changed.js and tests T-HJ1–T-HJ4. Updated diagram 6.3 from P2 to reflect what we actually built. | Ran the command "npm run build" and confirmed that the build finished with no errors. Collect.yml contents were reviewed line by line. Appendix C repository map was cross-checked with the actual repository. Ran npm test (30/30 pass), ran changed.js on the real bot commit 6235420 (changed) and on a copy differing only in lastUpdated (unchanged). Checked the diagram 6.3 and confirmed that it reflects our system. |

### Appendix A — Collaboration evidence

N/A, the team uses GitHub (see §0.3).

### Appendix C — Repository map

```
whoosh-events/
├── .github/workflows/collect.yml   hourly job: runs npm run collect, commits events.json to main
├── docs/                           p1/, p2/ (submitted PDFs, diagrams), p3/sections/ (each member's sections), p3/diagrams/, temp/
├── public/data/events.json         the event list the website reads
├── scripts/collect/                utd.js, nebula.js, merge.js, run.js, changed.js (collectors and the hourly job's change check)
├── src/                            React app: App.tsx, types.ts, components/, pages/, lib/
├── tests/                          unit/ (Vitest tests), spikes/S-01 (spike code and the 41 sample events)
└── index.html, package.json, vite.config.ts, tsconfig*.json
```
