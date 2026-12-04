# Sprint 4 Report

- **Product Name:** Verilet
- **Team Name:** Verilet
- **Date:** December 1, 2026
- **Team Members & Roles:**
  - Adan Magaña-Bravo — Scrum Master
  - Yifei Peng — Product Owner
  - Aubrey Hayes — Team Member
  - Devarsh Krishnan Jayakrishnan — Team Member
  - Lars Voigt-Bui — Team Member

---

## Actions to Stop Doing

1. **Stop packing too many tasks into a single sprint.**  
   _Explanation:_ Sprint 4 was scoped at 70.0 ideal work hours across 14 planned tasks in a 13-day window. While the team completed 60.0 hours and closed 6 of 8 user stories, overloading the sprint left two tasks (`SCRUM-17-T-2` and `SCRUM-64-T-3`) incomplete at the cutoff. Scoping sprints with realistic capacity and buffer for integration and bug fixes will improve predictability.

---

## Actions to Start Doing (Wish We Did)

1. **Start finishing documentation early in the process.**  
   _Explanation:_ Several planning and review documents (such as the release plan and earlier sprint documentation) were finalized or updated near or after the sprint boundary. Completing documentation early in the process keeps specs, plans, and architectural decisions aligned with implementation from the start.

---

## Actions to Keep Doing

1. **Keep reviewing pull requests quickly so teammates stay unblocked and can keep moving.**  
   _Explanation:_ The team maintained fast PR review turnaround throughout Sprint 4, allowing teammates to merge 12 planned tasks (plus follow-up share UI, bug-fix, and documentation PRs) without bottlenecks in the review pipeline.

---

## Work Completed / Not Completed

### User Stories Completed During Sprint 4

- **Fully Completed User Stories:** **6 user stories**  
  _Explanation:_ In accordance with Verilet's Definition of Done and CSE 115A sprint criteria, a user story is marked completed only when all constituent tasks, acceptance criteria, automated Vitest test suites, and peer code reviews are approved and merged to `main`. In Sprint 4, 6 out of 8 planned user stories achieved 100% completion across both the task and user story levels. No unplanned user stories were merged during the sprint (additional merges were follow-up bug fixes and documentation).
  1. `SCRUM-70`: "As a student, I want to see a risk rating of the listing I care about so that I can quickly decide whether it is safe and dig into why." (8 pts · Aubrey Hayes)
  2. `SCRUM-68`: "As a user, I want to create an account so that I can securely log in, access my saved rental scans, and manage my checked listings across sessions." (5 pts · Devarsh Krishnan Jayakrishnan)
  3. `SCRUM-69`: "As a student, I want to save the results of my scans to look at later." (5 pts · Devarsh Krishnan Jayakrishnan)
  4. `SCRUM-16`: "As a student, I want to know if the provided contact information is suspicious." (5 pts · Adan Magaña-Bravo)
  5. `SCRUM-18`: "As a student, I want the system to alert me if the lister asks for high-risk payment methods so that I don't send money through unsafe methods." (5 pts · Lars Voigt-Bui)
  6. `SCRUM-24`: "As a student, I want to share the result of my scan with others." (3 pts · Devarsh Krishnan Jayakrishnan)

- **Tasks Completed from Sprint 4 User Stories (60.0 Ideal Work Hours, Sprint 4 Plan Baseline):**
  1. **`SCRUM-18-T-2`**: Build proximity regex detecting P2P cash apps (Zelle, Venmo, CashApp, Chime) paired with advance deposit terms.
     - _Parent Story:_ User Story 7 (`SCRUM-18`: High-risk payment method alerts)
     - _Assignee:_ Lars Voigt-Bui
     - _Estimated Ideal Work Hours:_ 6.0 hours _(Merged Nov 21 via PR #25)_
  2. **`SCRUM-68-T-1`**: Client-side authentication shell, branded Clerk views, navigation header, and signed-in dashboard/history views.
     - _Parent Story:_ User Story 2 (`SCRUM-68`: User account creation & authentication)
     - _Assignee:_ Devarsh Krishnan Jayakrishnan
     - _Estimated Ideal Work Hours:_ 8.0 hours _(Merged Nov 23 via PR #22)_
  3. **`SCRUM-16-T-1`**: Build phone normalization and geographic area code risk classification.
     - _Parent Story:_ User Story 4 (`SCRUM-16`: Suspicious contact information detection)
     - _Assignee:_ Adan Magaña-Bravo
     - _Estimated Ideal Work Hours:_ 6.0 hours _(Merged Nov 23 via PR #33)_
  4. **`SCRUM-70-T-1`**: Backend evaluation orchestrator service and `POST /api/evaluate` endpoint.
     - _Parent Story:_ User Story 1 (`SCRUM-70`: Risk rating & scoring engine)
     - _Assignee:_ Aubrey Hayes
     - _Estimated Ideal Work Hours:_ 4.0 hours _(Merged Nov 23 via PR #34)_
  5. **`SCRUM-70-T-2`**: Deterministic listing risk scoring engine with weighted factors and diagnostic check normalization.
     - _Parent Story:_ User Story 1 (`SCRUM-70`: Risk rating & scoring engine)
     - _Assignee:_ Aubrey Hayes
     - _Estimated Ideal Work Hours:_ 4.0 hours _(Merged Nov 25 via PR #36)_
  6. **`SCRUM-69-T-1`**: Backend scan persistence service, MongoDB saved-scans model, and `/api/scans` retrieval API.
     - _Parent Story:_ User Story 3 (`SCRUM-69`: Save and view scan results)
     - _Assignee:_ Devarsh Krishnan Jayakrishnan
     - _Estimated Ideal Work Hours:_ 6.0 hours _(Merged Nov 28 via PR #35)_
  7. **`SCRUM-17-T-1`**: OpenCorporates API client, 5000ms timeout handling, and entity caching.
     - _Parent Story:_ User Story 5 (`SCRUM-17`: Registered agency & business verification)
     - _Assignee:_ Lars Voigt-Bui
     - _Estimated Ideal Work Hours:_ 4.0 hours _(Merged Nov 29 via PR #37)_
  8. **`SCRUM-24-T-1`**: Open a shared scan result from a URL-safe encoded link (`/shared/:data`).
     - _Parent Story:_ User Story 8 (`SCRUM-24`: Share scan results with others)
     - _Assignee:_ Devarsh Krishnan Jayakrishnan
     - _Estimated Ideal Work Hours:_ 5.0 hours _(Sprint 4 plan baseline; 4.0h in task spec · Merged Nov 29 via PR #41)_
  9. **`SCRUM-64-T-1`**: Build cross-platform listing search/scrapers for platforms other than Craigslist.
     - _Parent Story:_ User Story 6 (`SCRUM-64`: Cross-platform duplicate listing detection)
     - _Assignee:_ Yifei Peng
     - _Estimated Ideal Work Hours:_ 2.0 hours _(Sprint 4 plan baseline; 6.0h in task spec · Merged Nov 29 via PR #40)_
  10. **`SCRUM-70-T-3`**: End-to-end frontend listing evaluation integration, loading overlay, and diagnostics UI.
      - _Parent Story:_ User Story 1 (`SCRUM-70`: Risk rating & scoring engine)
      - _Assignee:_ Aubrey Hayes
      - _Estimated Ideal Work Hours:_ 4.0 hours _(Merged Nov 29 via PR #42)_
  11. **`SCRUM-64-T-2`**: Implement cross-listing comparison engine and duplicate fraud flagging.
      - _Parent Story:_ User Story 6 (`SCRUM-64`: Cross-platform duplicate listing detection)
      - _Assignee:_ Yifei Peng
      - _Estimated Ideal Work Hours:_ 6.0 hours _(Merged Nov 30 via PR #46)_
  12. **`SCRUM-16-T-2`**: Detect obfuscated contact numbers in listing descriptions.
      - _Parent Story:_ User Story 4 (`SCRUM-16`: Suspicious contact information detection)
      - _Assignee:_ Adan Magaña-Bravo
      - _Estimated Ideal Work Hours:_ 5.0 hours _(Merged Nov 30 via PR #38)_

  _Additional task under `SCRUM-24`:_ **`SCRUM-24-T-2`** (Share a scan's link from the results page and My scans · Devarsh Krishnan Jayakrishnan · 3.0h in task spec · Merged Nov 30 via PR #48) was completed as a follow-up task to wire the Share buttons to `SCRUM-24-T-1`. Non-story bug-fix and documentation PRs merged during the sprint (`SCRUM-84-T-1`, `SCRUM-87-T-1`, `SCRUM-87-T-2`, `SCRUM-82`, `SCRUM-22-T-1`) are excluded from user story hours.

---

### User Stories Not Completed During Sprint 4

_The following 2 user stories were planned for Sprint 4 and had partial task completion, but remained incomplete at the December 1 cutoff:_

1. **User Story 5: As a student renter, I want to verify that a rental company or property management agency is an officially registered business, so that I don't send money or personal details to a fake entity.**
   - _Jira Key:_ `SCRUM-17` | _Story Points:_ 5 | _Priority Rating:_ 3
   - _Completed in Sprint 4:_ 1 task (`SCRUM-17-T-1` [4.0 hrs]: OpenCorporates API client, timeout handling, and entity caching, merged via PR #37).
   - _Remaining Work / Reason Not Completed:_ The second task, `SCRUM-17-T-2` (4.0 hrs: Agency verification evaluator and corporate indicator heuristics), was not finalized and merged before the sprint cutoff.

2. **User Story 6: As a student, I want to know if the housing is being listed elsewhere.**
   - _Jira Key:_ `SCRUM-64` | _Story Points:_ 5 | _Priority Rating:_ 3
   - _Completed in Sprint 4:_ 2 tasks (`SCRUM-64-T-1` [2.0 hrs planned] and `SCRUM-64-T-2` [6.0 hrs], merged via PRs #40 and #46).
   - _Remaining Work / Reason Not Completed:_ The third task, `SCRUM-64-T-3` (6.0 hrs: Add contact field extraction and parsing to dedicated Craigslist scraper), was not finalized and merged before the sprint cutoff.

---

## Work Completion Rate

- **Total User Stories Fully Completed:** 6 user stories
- **Total Planned Tasks Completed from User Stories:** 12 tasks _(plus follow-up task `SCRUM-24-T-2`)_
- **Total Estimated Ideal Work Hours Completed:** 60.0 hours
- **Total Days in Sprint 4:** 13 days _(November 19 – December 1, 2026)_

### Sprint 4 Velocity

- **User Stories Completed per Day:**  
  $$\frac{6\text{ stories}}{13\text{ days}} = 0.46\text{ stories/day}$$

- **Tasks Completed per Day:**  
  $$\frac{12\text{ tasks}}{13\text{ days}} = 0.92\text{ tasks/day}$$

- **Ideal Work Hours Completed per Day:**  
  $$\frac{60.0\text{ ideal hours}}{13\text{ days}} = 4.62\text{ ideal hours/day}$$

### Multi-Sprint Averages

_Computed across all sprints (Sprint 1: 14 days, Sprint 2: 14 days, Sprint 3: 14 days, Sprint 4: 13 days; Total: 55 days):_

- **Total Ideal Work Hours Completed Across All Sprints:**  
  $$21.75\text{ hours (S1)} + 15.00\text{ hours (S2)} + 41.00\text{ hours (S3)} + 60.00\text{ hours (S4)} = 137.75\text{ ideal work hours}$$

- **Average Ideal Work Hours Completed per Day (Across All Sprints):**  
  $$\frac{137.75\text{ ideal hours}}{55\text{ days}} = 2.50\text{ ideal hours/day}$$

- **Average Fully Completed User Stories per Day (Across All Sprints):**  
  $$\frac{0\text{ stories (S1)} + 0\text{ stories (S2)} + 6\text{ stories (S3)} + 6\text{ stories (S4)}}{55\text{ days}} = \frac{12}{55} = 0.22\text{ stories/day}$$

- **Average Completed Work Tasks per Day (Across All Sprints):**  
  $$\frac{10\text{ tasks (S1)} + 4\text{ tasks (S2)} + 10\text{ tasks (S3)} + 12\text{ tasks (S4)}}{55\text{ days}} = \frac{36}{55} = 0.65\text{ task units/day}$$

---

## Sprint Burnup Chart

- **Total Planned Scope:** 70.00 Ideal Work Hours (8 User Stories, 14 Planned Tasks)
- **Completed Work:** 60.00 Ideal Work Hours (6 Fully Completed User Stories, 12 Planned Tasks)
- **Remaining / Incomplete:** 10.00 Ideal Work Hours (`SCRUM-17-T-2` [4.0h], `SCRUM-64-T-3` [6.0h])
