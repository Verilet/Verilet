---
id: SCRUM-24-T-2
story: SCRUM-24
sprint: 4
assignee: Devarsh Krishnan Jayakrishnan
estimate_hours: 3
---

# Share a scan's link from the results page and My scans

## Description

Serves SCRUM-24 (As a student, I want to share the result of my scan with others). The Share buttons currently copy one line of text. This task makes them hand out the share link from SCRUM-24-T-1, so the people a student rents with can open the full result: through the phone's share sheet where there is one, otherwise by copying the summary and the link. Depends on SCRUM-24-T-1. Jira: SCRUM-81.

Out of scope: the shared result page itself (SCRUM-24-T-1).

## Specs

- `shareScan(scan)` in `client/src/lib/share.ts` resolves a `ShareOutcome`: `'shared'`, `'copied'`, `'cancelled'` or `'failed'`.
  - The link is the page's origin plus `sharePathFor(scan)`, for example `http://localhost:5173/shared/eyJ...`.
  - When `navigator.share` exists, it calls it with `{ title: 'Verilet result', text: shareText(scan), url: <link> }` and resolves `'shared'`. If the student closes the sheet (an `AbortError`), it resolves `'cancelled'`.
  - When there is no `navigator.share`, or it fails with any other error, it copies `shareText(scan)`, a new line, and the link with `navigator.clipboard.writeText` and resolves `'copied'`.
  - If copying also fails, it resolves `'failed'`. It never throws.
- `ShareStatus` becomes `{ id, outcome }`, where `outcome` is `'shared'`, `'copied'` or `'failed'`. `shareButtonLabel(scanId, status, idleLabel)` returns `"Shared"`, `"Copied"` or `"Couldn't share"` for that scan, and `idleLabel` otherwise.
- The **Share result** button on the results page (`client/src/views/ResultsView.tsx`) and the **Share** button on each My scans row (`client/src/views/ScansView.tsx`) call `shareScan` through `App`. For two seconds the button reads the status, and the page's polite live region announces it (on My scans, followed by "the result for <listing>"). After `'cancelled'` nothing changes.

## Requirements

- Client only, no new dependencies. Uses `sharePathFor` and `shareText`; `copyShareText` is replaced by `shareScan`.
- No `any`; JSDoc with `@param` and `@returns` on every function, per `docs/style-guide.md`.
- Existing client tests keep passing; the older share tests in `client/tests/lib.test.ts` are updated to the new outcomes.
- Tests live in `client/tests/SCRUM-24-T-2_shareButtons.test.tsx`, run offline, and stub `navigator.share` and `navigator.clipboard`.

## Acceptance criteria

1. With `navigator.share`, pressing Share on the results page opens the share sheet with the title "Verilet result", the one-line summary, and a link whose path opens the same result through `readSharedScan`, and the button reads "Shared".
2. Closing the share sheet leaves the button reading "Share result", announces nothing, and copies nothing.
3. Without `navigator.share`, pressing Share copies the summary and the share link on its own line, and the button reads "Copied".
4. If sharing and copying both fail, the button reads "Couldn't share", and the page doesn't crash.
5. On My scans, a row's Share button shares that row's scan, reads the status, and the live region announces it with the listing's title; the status is gone after two seconds.

## Tests

File: `client/tests/SCRUM-24-T-2_shareButtons.test.tsx`
Setup for all: `<App loggedIn initialScans={[scan]} />` in a `MemoryRouter`, opened on the scan's results page or on `/scans`. `navigator.share` and `navigator.clipboard` are replaced per test with `Object.defineProperty` and put back after it, and buttons are pressed with `fireEvent` (user-event swaps in its own clipboard). Test names start with the task ID and the criterion, grouped under `describe('SCRUM-24-T-2: share buttons', ...)`.

| Test name                                                                      | Setup                                                                                 | Asserts                                                                                                                                                              | Criterion |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| `SCRUM-24-T-2 [Criterion 1] opens the share sheet with the result's link`      | `navigator.share` resolves; press Share result                                        | called once with title "Verilet result", `shareText(scan)` and a `url` whose path's data gives back the scan's shareable fields; the button reads "Shared"           | 1         |
| `SCRUM-24-T-2 [Criterion 2] changes nothing when the share sheet is closed`    | `navigator.share` rejects with an `AbortError`; press Share result                    | the button still reads "Share result"; the live region is empty; `writeText` was not called                                                                          | 2         |
| `SCRUM-24-T-2 [Criterion 3] copies the summary and link without a share sheet` | no `navigator.share`; `writeText` resolves; press Share result                        | `writeText` got the summary, a new line and the link; the button reads "Copied"                                                                                      | 3         |
| `SCRUM-24-T-2 [Criterion 4] says it couldn't share when both ways fail`        | `navigator.share` rejects with a `TypeError`; `writeText` rejects; press Share result | the button reads "Couldn't share"; the result is still on screen                                                                                                     | 4         |
| `SCRUM-24-T-2 [Criterion 5] shares a My scans row and announces it`            | on `/scans` with fake timers, `navigator.share` resolves; press the row's Share       | shared with that scan's link; the row's button reads "Shared"; the live region reads "Shared the result for <title>"; after 2 seconds the button reads "Share" again | 5         |
