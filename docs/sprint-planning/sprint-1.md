# Sprint 1 Plan

- **Document Name:** Sprint 1 Plan
- **Product Name:** Verilet
- **Team Name:** Verilet
- **Sprint Completion Date:** October 21, 2026
- **Revision Number:** Revision 1.0
- **Revision Date:** November 28, 2026

---

## Goal

Lay the foundation for Verilet: agree on the product name, MVP scope and prioritized user stories, research the housing scam patterns and landlord and lease check data sources the product will rely on, and set up the tech stack, repository, CI pipeline, architecture and first wireframes so development can start in Sprint 2.

---

## Task Listing, Organized by User Story

_Sprint 1 is a setup sprint, so its work is tracked as tasks under one Jira epic, `SCRUM-5` ("Planning & Project Setup"), rather than as product user stories. The tasks are grouped by what they deliver and listed in priority order from most important (top) to least important (bottom). Every task has an estimate of at most 4 ideal hours._

### Work area 1 ("As a team, we want to agree on what Verilet is and what the MVP includes, so that every sprint builds toward the same product.")

- **Jira Epic:** `SCRUM-5` (Planning & Project Setup)
- **Priority Rating:** 1 (Highest)
- **Sprint 1 Tasks:**
  1. Choose the product name and team name: check domains and existing apps or trademarks, vote, and record the decision (`SCRUM-6`) (0.25 ideal hours · Team)
  2. Define the MVP scope: confirm the product goal, decide which user stories are MVP and which come later, and list what is explicitly not being built (`SCRUM-7`) (1 ideal hour · Lars Voigt-Bui)
  3. Review and refine the user stories and priorities: "As a ___, I want ___ so that ___" wording, acceptance criteria for priority 1–2 stories, and the Sprint 1–4 rows in the release plan (`SCRUM-8`) (2 ideal hours · Adan Magaña-Bravo)

**Total for work area 1 (3 tasks combined):** 3.25 ideal hours

---

### Work area 2 ("As a team, we want to research housing scams and the data we can check against, so that Verilet's risk rating is based on real patterns.")

- **Jira Epic:** `SCRUM-5` (Planning & Project Setup)
- **Priority Rating:** 1 (Highest)
- **Sprint 1 Tasks:**
  1. Research landlord background check and lease check options: public property records, business registries, scam report databases, their cost, legal limits and APIs, and recommend one approach for the first build (`SCRUM-9`) (4 ideal hours · Yifei Peng)
  2. Research common housing scam patterns: below-market rent, wire, Zelle, gift card and crypto requests, "owner out of the country" and copied listings, which of them can be detected from a pasted link and form, a first red-flag list with plain-language explanations, and rent data sources for the below-market check (`SCRUM-10`) (4 ideal hours · Lars Voigt-Bui)

**Total for work area 2 (2 tasks combined):** 8 ideal hours

---

### Work area 3 ("As a team, we want a working codebase and pipeline, so that everyone can start building in Sprint 2.")

- **Jira Epic:** `SCRUM-5` (Planning & Project Setup)
- **Priority Rating:** 2
- **Sprint 1 Tasks:**
  1. Decide the platform and tech stack: web app or mobile, the frontend, backend and hosting each member can learn, and where the risk score logic lives (`SCRUM-11`) (1 ideal hour · Team)
  2. Set up the repository, branching rules and team workflow: create the GitHub repo, agree on branch and pull request rules, and write a README (`SCRUM-13`) (4 ideal hours · Aubrey Hayes)
  3. Set up the CI pipeline: GitHub Actions for linting and tests on every pull request, automatic deploys of `main`, and secrets kept out of the repo (`SCRUM-25`) (2 ideal hours · Aubrey Hayes)
  4. Draw the architecture diagram: users, web app, backend API, analysis engine (red flags, price check, landlord check, risk scorer) and data sources, showing how a submitted listing becomes a risk rating (`SCRUM-26`) (1.5 ideal hours · Aubrey Hayes)

**Total for work area 3 (4 tasks combined):** 8.5 ideal hours

---

### Work area 4 ("As a team, we want a release plan and first screen designs, so that we know what each sprint delivers and what the core screens look like.")

- **Jira Epic:** `SCRUM-5` (Planning & Project Setup)
- **Priority Rating:** 2
- **Sprint 1 Tasks:**
  1. Write the release plan and Sprint 1 plan: set a realistic MVP release date, assign stories to Sprints 1–4 by priority, and pick the Sprint 1 goal and tasks (`SCRUM-14`) (2 ideal hours · Devarsh Krishnan Jayakrishnan)
  2. Set up the Figma board and first wireframes: the paste-a-link and listing form screen, and the results screen with the Low, Medium and High rating and a "More details" panel with the 0–100 score and red flags (`SCRUM-12`) (4 ideal hours · Devarsh Krishnan Jayakrishnan)

**Total for work area 4 (2 tasks combined):** 6 ideal hours

---

### Total Planned Sprint Effort

- **Carried-Over Scope:** None (first sprint)
- **New Scope:** 25.75 ideal work hours across 11 tasks (`SCRUM-6` [0.25h], `SCRUM-7` [1h], `SCRUM-8` [2h], `SCRUM-9` [4h], `SCRUM-10` [4h], `SCRUM-11` [1h], `SCRUM-13` [4h], `SCRUM-25` [2h], `SCRUM-26` [1.5h], `SCRUM-14` [2h], `SCRUM-12` [4h])
- **Total Planned Sprint 1 Scope:** **25.75 ideal work hours** across 4 work areas (11 discrete tasks)
- **Average Task Size:** 2.34 ideal hours per task (all $\le 4$ hours)

---

## Team Roles

- Yifei Peng: Developer, Product Owner
- Devarsh Krishnan Jayakrishnan: Developer, Scrum Master
- Aubrey Hayes: Developer
- Lars Voigt-Bui: Developer
- Adan Magaña-Bravo: Developer

---

## Initial Task Assignment

- **Yifei Peng:** Work area 2, Initial Task: Research landlord background check and lease check options (`SCRUM-9` · 4h)
- **Devarsh Krishnan Jayakrishnan:** Work area 4, Initial Task: Write the release plan and Sprint 1 plan (`SCRUM-14` · 2h), then the Figma board and first wireframes (`SCRUM-12` · 4h)
- **Aubrey Hayes:** Work area 3, Initial Task: Set up the repository, branching rules and team workflow (`SCRUM-13` · 4h)
- **Lars Voigt-Bui:** Work area 1, Initial Task: Define the MVP scope (`SCRUM-7` · 1h), then research common housing scam patterns (`SCRUM-10` · 4h)
- **Adan Magaña-Bravo:** Work area 1, Initial Task: Review and refine the user stories and priorities (`SCRUM-8` · 2h)
- **Whole team:** Choose the product and team name (`SCRUM-6`) and decide the tech stack (`SCRUM-11`) together at the first meeting

---

## Initial Burnup Chart

- **Document Name / Chart Label:** Sprint 1 Initial Burnup Chart - Project Verilet
- **Hosting & Location:** The burnup chart is hosted in Google Sheets and tracks progress toward sprint completion. The end-of-sprint chart is archived in the repository at `docs/assets/sprint_1_burnup_chart.svg` and shown in the [Sprint 1 Report](../sprint-review/sprint-1.md).
- **Baseline Scope:** Plotted at 25.75 total ideal work hours across 14 sprint days (October 7 – October 21, 2026), starting at Day 0 with 0 completed hours and a planned completion trajectory averaging ~1.8 ideal hours/day across the 5-person team.

---

## Initial Scrum Board

The team manages its Scrum board digitally in Jira at:  
[**Jira Scrum Board (Project SCRUM, Board 1)**](https://slugsafe.atlassian.net/jira/software/projects/SCRUM/boards/1).

The Jira project and board were set up at sprint kickoff to track the Sprint 1 tasks; this setup isn't a separate estimated task. The board uses the standard Jira columns (**To Do**, **In Progress**, **In Review** and **Done**). All Sprint 1 tasks belong to the `SCRUM-5` epic:

| Jira Key       | Task Summary                                             | Owner                         | Estimate | Status at Sprint Kickoff |
| :------------- | :------------------------------------------------------- | :---------------------------- | :------- | :----------------------- |
| **`SCRUM-6`**  | Choose product name and team name                        | Team                          | 0.25h    | To Do                    |
| **`SCRUM-7`**  | Define MVP scope                                         | Lars Voigt-Bui                | 1h       | To Do                    |
| **`SCRUM-8`**  | Review and refine user stories and priorities            | Adan Magaña-Bravo             | 2h       | To Do                    |
| **`SCRUM-9`**  | Research landlord background check / lease check options | Yifei Peng                    | 4h       | To Do                    |
| **`SCRUM-10`** | Research common housing scam patterns (red flags)        | Lars Voigt-Bui                | 4h       | To Do                    |
| **`SCRUM-11`** | Decide platform and tech stack                           | Team                          | 1h       | To Do                    |
| **`SCRUM-13`** | Set up repository, branching rules and team workflow     | Aubrey Hayes                  | 4h       | To Do                    |
| **`SCRUM-25`** | Set up CI pipeline                                       | Aubrey Hayes                  | 2h       | To Do                    |
| **`SCRUM-26`** | Architecture diagram                                     | Aubrey Hayes                  | 1.5h     | To Do                    |
| **`SCRUM-14`** | Write release plan and Sprint 1 plan                     | Devarsh Krishnan Jayakrishnan | 2h       | To Do                    |
| **`SCRUM-12`** | Set up Figma board and first wireframes                  | Devarsh Krishnan Jayakrishnan | 4h       | To Do                    |

---

## Scrum Times

The team meets online:

1. **Monday at 4:30 PM – 5:30 PM** (Online)  
   **TA/Tutor Visit Meeting:** The weekly section meeting with the course teaching staff.
2. **Stand-ups over Discord**, scheduled during the week as needed.

---

## Release Plan Status

The release plan is written during Sprint 1 (`SCRUM-14`). It sets the MVP release for the end of Sprint 4 and assigns the prioritized user stories to Sprints 2–4.
