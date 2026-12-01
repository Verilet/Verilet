# Sprint 2 Plan

- **Document Name:** Sprint 2 Plan
- **Product Name:** Verilet
- **Team Name:** Verilet
- **Sprint Completion Date:** November 4, 2026
- **Revision Number:** Revision 1.0
- **Revision Date:** November 4, 2026

---

## Goal

Develop the foundational rental-listing verification experience for Verilet by allowing student renters to manually enter rental information or paste a listing URL for automatic extraction, while establishing the initial user-facing explanation and backend services for identifying suspicious rental prices and high-risk payment methods.

---

## Task Listing, Organized by User Story

_User stories and items from the Jira backlog (Sprint 2: October 22 – November 4) are listed in priority order from most important (top) to least important (bottom). Technical tasks are intended to be broken into manageable units of work, with an individual task size of no more than 6 ideal hours._

### User story 1 ("As a student, I want to fill out a simple form about a rental listing, so I can check if it's a scam.")

- **Jira Issue Key:** `SCRUM-15`
- **Priority Rating:** 1 (Highest)
- **Story Points:** 8
- **Assignee:** Devarsh Krishnan Jayakrishnan
- **Sprint 2 Tasks:**
  1. Implement a manual rental listing form with inputs for rent, property address, space type, and listing description (SCRUM-15-T-1).
  2. Implement input validation and prepare the form to submit listing information for verification.

**Total for user story 1:** Implementation and validation effort to be confirmed from the original Jira estimates.

---

### User story 2 ("As a student, I want a short explanation of how Verilet works, so I know what to enter and what my result means.")

- **Jira Issue Key:** `SCRUM-48`
- **Priority Rating:** 2
- **Story Points:** 5
- **Assignee:** Devarsh Krishnan Jayakrishnan
- **Sprint 2 Tasks:**
  1. Design a three-step explanation layout and create initial wireframes for the Check page (SCRUM-48-T-7).
  2. Plan the interactive explanation of Verilet's verification process for users, including the four-tier verification experience (SCRUM-48-T-8).

**Total for user story 2:** 9 ideal hours (4 hours for initial layout and wireframes; 5 hours for interactive explanation).

---

### User story 3 ("As a student, I want to paste a listing link so that I don't have to spend time typing out information by hand while still having the chance to verify it.")

- **Jira Issue Key:** `SCRUM-3`
- **Priority Rating:** 2
- **Story Points:** 8
- **Assignee:** Aubrey Hayes
- **Sprint 2 Tasks:**
  1. Build a POST /api/scrape endpoint with Schema.org JSON-LD extraction, OpenGraph metadata fallback, and 5000ms timeout handling (SCRUM-3-T-1) (4 ideal hours).
  2. Implement a dedicated Craigslist Cheerio HTML scraper with text sanitization, price normalization, and domain routing (SCRUM-3-T-2) (6 ideal hours).
  3. Develop the frontend listing-link input component with URL validation, loading spinner, and integration with the listing form (SCRUM-3-T-3) (5 ideal hours).
  4. Implement the form redirect and inline review alert after a listing URL is submitted (SCRUM-3-T-4) (5 ideal hours).

**Total for user story 3:** 20 ideal hours.

---

### User story 4 ("As a student, I want the system to alert me if the lister asks for high-risk payment methods so that I don't send money through unsafe methods.")

- **Jira Issue Key:** `SCRUM-18`
- **Priority Rating:** 3
- **Story Points:** 5
- **Assignee:** Lars Voigt-Bui
- **Sprint 2 Tasks:**
  1. Research and implement detection of untraceable payment terms, including cryptocurrency, wire transfers, and gift cards, within listing descriptions (SCRUM-18-T-1) (6 ideal hours).
  2. Implement detection of peer-to-peer payment applications and advance deposit requests, identifying potentially suspicious combinations of payment terms (SCRUM-18-T-2) (6 ideal hours).

**Total for user story 4:** 12 ideal hours.

---

### User story 5 ("As a student, I want to be told if the listing is greatly below the average rental price so that I don't fall for a listing that's too good to be true.")

- **Jira Issue Key:** `SCRUM-19`
- **Priority Rating:** 3
- **Story Points:** 5
- **Assignee:** Yifei Peng
- **Sprint 2 Tasks:**
  1. Research and implement rental-price outlier comparison logic using Santa Cruz rental market median thresholds (SCRUM-19-T-1) (6 ideal hours).
  2. Develop HUD Fair Market Rent benchmark lookup tables for Santa Cruz-Watsonville and room sublease baseline thresholds (SCRUM-19-T-2) (5 ideal hours).
  3. Set up a MongoDB Atlas test database and implement backend tests for rental-price comparisons, room adjustments, and boundary thresholds (SCRUM-19-T-3) (3 ideal hours).

**Total for user story 5:** 14 ideal hours.

---

### Total Planned Sprint Effort

- **Sprint 1 Carried-Over Scope:** 5.0 ideal work hours across 2 items (`SCRUM-12` [4h], Definition of Done [1h]).
- **New Stories Scope:** Task estimates currently total at least 30.0 ideal work hours
- **Total Planned Sprint 2 Scope:** About 50.0 ideal work hours across 5 user stories.
- **Average Task Size:** About 5 ideal hours per task.

---

## Team Roles

- Aubrey Hayes: Developer
- Yifei Peng: Developer, Product Owner
- Lars Voigt-Bui: Developer, Scrum Master
- Devarsh Krishnan Jayakrishnan: Developer
- Adan Magaña-Bravo: Developer

---

## Initial Task Assignment

- **Devarsh Krishnan Jayakrishnan:** User Story 1 (`SCRUM-15`: "As a student, I want to fill out a simple form about a rental listing..."), Initial Task: Implement the manual rental listing form with inputs for rent, address, space type, and listing description.

- **Devarsh Krishnan Jayakrishnan:** User Story 2 (`SCRUM-48`: "As a student, I want a short explanation of how Verilet works..."), Initial Task: Design the Check page's three-step explanation layout and wireframes (`SCRUM-48-T-7`).

- **Aubrey Hayes:** User Story 3 (`SCRUM-3`: "As a student, I want to paste a listing link..."), Initial Task: Build the POST /api/scrape endpoint with JSON-LD extraction and OpenGraph metadata fallback (`SCRUM-3-T-1`).

- **Lars Voigt-Bui:** User Story 4 (`SCRUM-18`: "As a student, I want the system to alert me if the lister asks for high-risk payment methods..."), Initial Task: Research and implement detection of untraceable payment terms within rental listing descriptions (`SCRUM-18-T-1`).

- **Yifei Peng:** User Story 5 (`SCRUM-19`: "As a student, I want to be told if the listing is greatly below the average rental price..."), Initial Task: Develop HUD Fair Market Rent benchmark lookup tables for Santa Cruz-Watsonville and room sublease thresholds (`SCRUM-19-T-2`).

---

## Initial Burnup Chart

![Sprint 2 Initial Burnup Chart](../assets/sprint_2_initial_burnup.svg)

- **Document Name / Chart Label:** Sprint 2 Initial Burnup Chart - Project Verilet
- **Hosting & Location:** The initial burnup chart is hosted in Google Sheets and tracks progress toward sprint completion. The initial baseline chart is embedded above and archived in the repository at `docs/assets/sprint_2_initial_burnup.svg`.
- **Baseline Scope:** Plotted at 50.0 total ideal work hours across 14 sprint days (October 22, 2026 – November 4, 2026), starting at Day 0 with 0 completed hours and a planned completion trajectory averaging ~3.6 ideal hours/day across the 5-person team.

---

## Initial Scrum Board

The team manages its Scrum board exclusively and digitally via Jira at:  
[**Jira Scrum Board (Project SCRUM, Board 1)**](https://slugsafe.atlassian.net/jira/software/projects/SCRUM/boards/1).

The digital board is organized into standard Jira workflow columns (**To Do**, **In Progress**, **In Review**, and **Done**), with tasks mapped directly to their parent work items:

| Jira Key       | Work Item / User Story Summary                          | Tasks Not Started (To Do)                                                                                | Tasks in Progress                                                  | Status at Sprint Kickoff |
| :------------- | :------------------------------------------------------ | :------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------- | :----------------------- |
| **`SCRUM-15`** | Fill out a simple rental listing form (8 pts · Devarsh) | _(None)_                                                                                                 | `SCRUM-15-T-1`: Manual form implementation (Devarsh)               | In Progress              |
| **`SCRUM-48`** | Short explanation of Verilet (5 pts · Devarsh)          | `SCRUM-48-T-8`: Interactive four-tier explanation (5h)                                                   | `SCRUM-48-T-7`: Three-step layout & wireframes (4h · Devarsh)      | To Do / Active           |
| **`SCRUM-3`**  | Paste listing link to extract details (8 pts · Aubrey)  | `SCRUM-3-T-2`: Craigslist scraper (6h); `SCRUM-3-T-3`: URL input (5h); `SCRUM-3-T-4`: Form redirect (5h) | `SCRUM-3-T-1`: Scrape endpoint & metadata extraction (4h · Aubrey) | To Do / Active           |
| **`SCRUM-18`** | High-risk payment method alerts (5 pts · Lars)          | `SCRUM-18-T-2`: P2P payment and advance deposit detection (6h)                                           | `SCRUM-18-T-1`: Untraceable payment scanner (6h · Lars)            | To Do / Active           |
| **`SCRUM-19`** | Below-market rental price alert (5 pts · Yifei)         | `SCRUM-19-T-1`: Rental price outlier service (6h); SCRUM-19-T-3: MongoDB test database (3h)              | `SCRUM-19-T-2`: HUD rent benchmarks (5h · Yifei)                   | To Do / Active           |

---

## Scrum Times

The team conducts three scheduled Scrum meetings each week:

1. **Monday at 4:30 PM – 5:30 PM** (Online)  
   **TA/Tutor Visit Meeting:** As arranged with the course teaching staff, this extended session includes the TA/tutor visit and review.
2. **Wednesday at 6:00 PM – 6:15 PM** (Online stand-up via Discord)
3. **Friday at 6:00 PM – 6:15 PM** (Online stand-up via Discord)

---

## Release Plan Status

The team planned Sprint 2 as part of the initial development phase of Verilet's MVP. The sprint focused on establishing the core listing submission and verification foundations, including manual listing entry, automated listing extraction, suspicious payment detection, rental-price comparison, and user-facing explanations.

The work was intended to establish the foundation for subsequent sprints, where remaining functionality would be completed, integrated, tested, and reviewed before the final MVP release.
