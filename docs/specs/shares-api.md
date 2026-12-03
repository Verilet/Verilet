# Shared Results API

Stores a result someone shares, so the share link only needs a short ID: `https://verilet.vercel.app/s/k7Qx2mPa9Z` instead of a link that carries the whole result. Mounted at `/api/shares`.

Anyone can create or open a shared result; there is no sign-in. A shared result carries no personal details: the contact phone, landlord name, description, photos and scan ID are never sent.

## Responses

All responses use the standard envelopes:

- Success: `{ "success": true, "data": ... }`
- Error: `{ "success": false, "error": "Message", "details"?: ... }`

| Status | When                                                                                              |
| ------ | ------------------------------------------------------------------------------------------------- |
| `400`  | The body fails validation: `"Validation failed"`, with Zod's formatted field errors in `details`. |
| `404`  | The shared result doesn't exist, has expired, or the ID is malformed.                             |
| `429`  | Too many shares from one address: more than 30 in 10 minutes.                                     |
| `500`  | The database failed.                                                                              |

## Shared result

The same fields the client's share links carry (`sharedScanSchema` in `client/src/lib/shareLink.ts`), checked by `sharedResultSchema` in `server/src/schemas/sharedResult.schema.ts`, a strict object, so unknown fields are rejected:

```ts
{
  listingUrl: string; // http(s) link, at most 2,048 characters
  rent: number; // monthly, > 0 and at most 1,000,000
  bedrooms: 'room' | 'studio' | '1' | '2' | '3' | '4+';
  location: string; // at most 200 characters
  payment: 'bank-transfer' |
    'check' |
    'rental-platform' |
    'zelle-venmo' |
    'cash' |
    'wire' |
    'gift-card' |
    'crypto' |
    'other' |
    null;
  securityDeposit: number | null; // 0 to 1,000,000
  applicationFee: number | null; // 0 to 1,000,000
  score: number | null; // whole number, 0 to 100; null when there wasn't enough data
  checks: {
    id: string; // at most 60 characters
    title: string; // at most 120 characters
    detail: string; // at most 1,000 characters
    status: 'FLAG' | 'UNKNOWN' | 'OK' | 'SKIPPED';
  }
  []; // 1 to 20
  createdAt: string; // ISO timestamp of when the listing was checked
}
```

## Endpoints

### `POST /api/shares`

Body: a shared result. Answers `201` with `{ id }`, a 10-character ID of letters and digits. The share link is `/s/<id>` on the client.

### `GET /api/shares/:id`

Answers `200` with the shared result, or `404` when the ID is malformed, unknown or expired.

## Storage

- Collection `sharedresults`, model `SharedResultModel` in `server/src/models/sharedResult.model.ts`. The ID is the document's `_id`.
- Each shared result is deleted 90 days after it was shared, by a MongoDB TTL index on `sharedAt`. Links older than that answer `404`.
- IDs are random (`crypto.randomInt`), 62¹⁰ possibilities, so they can't be guessed or counted through. A clash with an existing ID is retried.

## Client

- Share buttons call `POST /api/shares` and share `/s/<id>`. If the API can't be reached, they fall back to a compressed link that carries the result itself (`/shared/z.<data>`), so sharing still works.
- `/s/:id` loads the result with `GET /api/shares/:id`. An unknown or expired ID shows "This share link doesn't work"; a network failure shows a message to try again.
