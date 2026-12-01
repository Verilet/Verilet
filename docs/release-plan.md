# Release Plan

- **Product name:** Verilet
- **Team name:** Verilet
- **Release name:** Minimum Viable Product
- **Release date:** 12/01/2026
- **Revision number:** 1.4 (11/28/2026)

---

## High Level Goals

- Be able to scan a rental listing by link or manual entry and receive a deterministic scam risk rating.
- Be able to explain red flags in housing listings (illegal deposits/fees, below-market rent, high-risk payments, and how Verilet works).
- Be able to create an account, save scan history, and share scan reports with roommates.

---

## User Stories

_Listed in priority order within each sprint._

### Sprint 1

None (dedicated to infrastructure, CI/CD, architecture, scoping, and scam/background-check research).

### Sprint 2

None completed (work carried into Sprint 3).

### Sprint 3

- **SCRUM-3:** As a student, I want to paste a listing link so that I don't have to spend time typing out information by hand. [8]
- **SCRUM-15:** As a student, I want to fill out a simple form about a rental listing, so I can check if it's a scam. [8]
- **SCRUM-21:** As a student, I want illegal deposits and excessive fees automatically flagged, so that I can avoid predatory rental scams. [5]
- **SCRUM-20:** As a student renter, I want to confirm that a property really exists and is a genuine residential home, so that I don't waste time or deposit money on scams. [5]
- **SCRUM-19:** As a student, I want to be told if the listing is greatly below the average rental price so that I don't fall for a listing that's too good to be true. [5]
- **SCRUM-48:** As a student, I want a short explanation of how Verilet works, so I know what to enter and what my result means. [5]

### Sprint 4

- **SCRUM-70:** As a student, I want to see a risk rating of the listing I care about so that I can quickly decide whether it is safe and dig into why. [8]
- **SCRUM-68:** As a user, I want to create an account so that I can securely log in, access my saved rental scans, and manage my checked listings across sessions. [5]
- **SCRUM-69:** As a student, I want to save the results of my scans to look at later. [5]
- **SCRUM-16:** As a student, I want to know if the provided contact information is suspicious. [5]
- **SCRUM-17:** As a student renter, I want to verify that a rental company or property management agency is an officially registered business, so that I don't send money or personal details to a fake entity. [5]
- **SCRUM-64:** As a student, I want to know if the housing is being listed elsewhere. [5]
- **SCRUM-18:** As a student, I want the system to alert me if the lister asks for high-risk payment methods so that I don't send money through unsafe methods. [5]
- **SCRUM-24:** As a student, I want to share the result of my scan with others. [3]

---

## Sanity Check

- **Total Scope vs. Capacity:** 77 story points total across 14 user stories for a 5-person team over 4 sprints (Sprints 1–3: 14 days each; Sprint 4: 13 days).
- **Work Distribution & Infrastructure:** Sprint 1 was reserved for infrastructure, CI/CD, architecture, and research spikes. Sprint 2 focused on backend/UI groundwork that finished merging in Sprint 3 (36 story points). Sprint 4 has 41 story points which is a lot for a 13-day final sprint alongside Thanksgiving + finals, though most stories are already actively in progress or review.

---

## Product Backlog

- As a renter, I want to see recommended next steps when a listing is flagged as high-risk so I know what actions to take. [3]
- As a student, I want to verify that a housing listing comes from the actual property owner or agency so I know it's not a bad actor. [5]
- As a student, I want to be able to check a landlord’s background so that I can know whether they are trustworthy [5]
- As a landlord, I want to verify my listing so that it is not flagged as a scam. [5]
