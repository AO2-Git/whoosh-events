# P3 — Austin Ou Yang: tasks and sections

Seker does not accept Google Docs history as evidence, so this file records my report sections in the repository. Anything marked **[FILL]** depends on work that has not happened yet.

---

## 1. Checklist: everything Austin owns

| # | Item | Where | Status |
|---|------|-------|--------|
| 1 | Setup: 41 sample events copied into `public/data/events.json`, Vitest added (`npm test`, `npm run coverage`), one placeholder file per teammate's card, `App.tsx` wired to them | commit 8b13ce7, PR #16 | Done, merged into `preproduction` |
| 2 | Hourly job: GitHub Action that runs `npm run collect` and commits `events.json` to `main` only when the events change (ADR-02, ADR-03, QR-03) | `.github/workflows/collect.yml`, commit 207d9b6, PR #18 | Done, merged into `preproduction` |
| 3 | Move `preproduction` into `main` (Habib merges) | PR #20 | Done, merged by Atharva, Dec 9 |
| 4 | Evidence: screenshot of one successful run of the job and the commit it made | Actions run 48440432008 (scheduled, 33 s, green) → bot commit 6235420 on `main` (309 events: 290 UTD, 19 Nebula) | Run and commit exist; [FILL] screenshot |
| 4b | Tests T-HJ1–T-HJ4: the job commits only when events change, and `events.json` matches the shared format | `scripts/collect/changed.js`, `tests/unit/hourlyJob.test.ts` | Open in this PR; [FILL] add to §4.3 and §0.2 after merge |
| 5 | Review Habib's PR (one real comment) | GitHub | [FILL] Habib has not opened a PR yet |
| 6 | Cover table, §0.1, §0.3, §3.1, Appendix A, Appendix C | report | Drafted below |
| 7 | Own rows in §0.2, §8, §9 | report | Drafted below |
| 8 | Final submission: remove blue boxes, check images are embedded, tag the final `main` commit `p3`, upload one PDF | Canvas, GitHub | [FILL] |

---

## 2. Sections (as in the report)

### Cover table

| Field | Value |
|---|---|
| Project title | Whoosh Events |
| Team number and section | Team 05, section [FILL] |
| Team members (name · net ID) | Austin Ou Yang (axo240008) · Habib Mashhood (hxm240043) · Jaiom Rola (jmr230006) · Ahmed Fouad (amm230041) · Atharva Thombare (axt230126) · Sinan Can Demir (dal715992) |
| Repository URL | https://github.com/AO2-Git/whoosh-events |
| Release tag or final commit hash | `p3`, tag on the final commit of `main`: [FILL] hash at submission |
| Demonstration slot | Wednesday, December 9, 2026, 1:00–1:12 PM, ECSS 2.306 |
| Document version | 2.0 |
| Date | [FILL] submission date |

### 0.1 Revision history

| Version | Date | Author | Summary of change |
|---|---|---|---|
| 1.0 | 11/08/2026 | Team 05 | P2 baseline |
| 2.0 | [FILL] | Team 05 | P3 final |

### 0.2 Contribution row

| Team member | What this person produced for P3 | Evidence | Verifiable at |
|---|---|---|---|
| Austin Ou Yang | Sample events in `public/data/events.json`, Vitest (`npm test`, `npm run coverage`), per-person placeholder files and `App.tsx` (PR #16); hourly job `.github/workflows/collect.yml` (PR #18). Report: cover, §0.1, §0.3, §3.1, Appendix A, Appendix C | Commits: 8b13ce7, 207d9b6 · PRs: #16, #18 | https://github.com/AO2-Git/whoosh-events |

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
| Verified by (name, machine, date) | Jaiom Rola, [FILL] machine, [FILL] date (see Appendix B) |

### 8 Individual evidence

| Member | What I produced · where to verify it · one thing I got wrong and fixed |
|---|---|
| Austin Ou Yang | Produced the setup/placeholder files for P3. When I added Vitest scripts, I accidentally pasted a second "scripts" block in package.json. I found this during a review before opening PR#16, so I removed the old one to avoid confusion. You can verify this in commit: 8b13ce7. |

### 9 AI-use log

| Member | Tool and version | What it was used for | How the output was verified |
|---|---|---|---|
| Austin Ou Yang | Claude, Dec 2026 | Created placeholder .tsx files so that App.tsx would not reject them. Collect.yml contents were generated. Generated Appendix C. | Ran the command "npm run build" and confirmed that the build finished with no errors. Collect.yml contents were reviewed line by line. Appendix C repository map was cross-checked with the actual repository. |

### Appendix A — Collaboration evidence

Not applicable: the team works in a Git repository (GitHub), see §0.3.

### Appendix C — Repository map

```
whoosh-events/
├── .github/workflows/collect.yml   hourly job: runs npm run collect, commits events.json to main
├── docs/                           p1/, p2/ (submitted PDFs, diagrams), p3/sections/ (each member's sections), temp/
├── public/data/events.json         the event list the website reads
├── scripts/collect/                utd.js, nebula.js, merge.js, run.js (collectors, run with npm run collect)
├── src/                            React app: App.tsx, types.ts, components/, pages/, lib/
├── tests/                          unit/ (Vitest tests), spikes/S-01 (spike code and sample events)
└── index.html, package.json, vite.config.ts, tsconfig*.json
```
