---
id: SCRUM-17-T-1
story: SCRUM-17
sprint: 4
assignee: Lars Voigt-Bui
estimate_hours: 4
---

# OpenCorporates API Client, Timeout Handling, and Entity Caching

## Description

Serves SCRUM-17 (verify corporate rental agencies against California registry records). This task implements the external OpenCorporates HTTP client in server/src/services/openCorporatesClient.service.ts. It validates query inputs with Zod, enforces an explicit 5000ms timeout, manages API key authorization, provides an in-memory cache to conserve API quota, and normalizes API responses (200 invalid body, 429 rate limit, 401/403 unauthorized, 404 not found, other non-2xx upstream error, timeout, network error). Out of scope: corporate indicator regex filters, business logic status evaluation (SCRUM-17-T-2), routes, and UI

## Specs

- Input validation schema colocated in server/src/services/openCorporatesClient.service.ts:

        - OpenCorporatesQuerySchema: z.string().trim()

        - Type derived via z.infer

        - ocCompanyRecordSchema: z.object({ name: z.string(), company_number: z.string(), current_status: z.string().nullish(), jurisdiction_code: z.string() })

        - ocResponseSchema: z.object({ results: z.object({ companies: z.array(z.object({ company: ocCompanyRecordSchema  })).optional() }).optional() })

        - Interface OpenCorporatesCompany: { name: string, company_number: string, current_status?: string | null, jurisdiction_code: string }, mirroring ocCompanyRecordSchema

- fetchCaliforniaCompany(query, options?):

        - Validates query with OpenCorporatesQuerySchema.safeParse(). If blank or invalid, returns { success: true, data: null }.

        - Normalizes query (trimmed, lowercased) and checks an in-memory cache Map. Returns cached entry if present.

        - Resolves API key from options?.apiKey or process.env.OPENCORPORATES_API_KEY. If unconfigured, returns { success: false, error: 'API_KEY_MISSING' } without making network calls.

        - Constructs URL: https://api.opencorporates.com/v0.4/companies/search?q=${encodeURIComponent(query)}&jurisdiction_code=us_ca&api_token=${apiKey}

        - Dispatches fetch with AbortSignal.timeout(5000).

        - On HTTP 200: validates the parsed JSON body with ocResponseSchema.safeParse(). If validation fails, returns { success: false, error: 'INVALID_RESPONSE' } without caching. Otherwise extracts data?.results?.companies?.[0]?.company ?? null, caches it, and returns { success: true, data: company }.

        - On HTTP 429: returns { success: false, error: 'RATE_LIMITED' }.

        - On HTTP 401 or 403: returns { success: false, error: 'UNAUTHORIZED'}.

        - On HTTP 404: returns { success: false, error: 'NOT_FOUND'}.

        - On any other non-2xx response ( Example: 500, 503  ): returns { success: false, error: 'UPSTREAM_ERROR' }.

        - On a timeout ( Example: AbortError or TimeoutError ): returns { success: false, error: 'TIMEOUT' }.

        - On any other thrown error ( Example: a network failure ): returns { success: false, error: 'NETWORK_ERROR' }.

        - Error results are never cached and never thrown.

        - Returns the shared worker envelope `ServiceResult<OpenCorporatesCompany | null, openCorpErrorTypes>` from `server/src/schemas/serviceResult.ts`: `{ success: true, data }` or `{ success: false, error, details? }`. Failures carry no `data` field.

        - Exports clearCompanyCache() to reset cache between test runs.

## Requirements

- Zod library validates both the Query input via OpenCorporatesQuerySchema and the API response body via ocResponseSchema; the OpenCorporatesCompany TypeScript interface mimics the validated company schema.

- Pure client layer; zero business scoring or scam flags.

- Unit tests in server/tests/SCRUM-17-T-1_openCorporatesClient.test.ts mock globalThis.fetch via Vitest (vi.spyOn(globalThis, 'fetch')); zero live network calls in CI.

- Enforces explicit 5000ms timeout per docs/architecture.md.

## Acceptance Criteria

1. A successful 200 response with matching company data returns { success: true, data: company }.

2. A successful 200 response with an empty companies list returns { success: true, data: null }.

3. Invalid or blank query strings return { success: true, data: null } without calling fetch.

4. Duplicate calls for the same normalized name return the cached result and only trigger fetch once.

5. Missing OPENCORPORATES_API_KEY returns { success: false, error: 'API_KEY_MISSING' } without dispatching an HTTP request.

6. Requests are sent to the OpenCorporates search endpoint with jurisdiction_code=us_ca, the API token, the URL-encoded query, and a 5000ms timeout signal.

7. HTTP 429 rate limit responses return { success: false, error: 'RATE_LIMITED' }.

8. Timeouts and other failures abort cleanly, never throw, and are not cached. Each returns { success: false, error } where error is one of: 'TIMEOUT' (requests longer than 5000ms), 'UNAUTHORIZED' (401/403), 'NOT_FOUND' (404), 'UPSTREAM_ERROR' (other non-2xx, such as 500 or 503), 'INVALID_RESPONSE' (200 with a malformed body), or 'NETWORK_ERROR' (any other failure).

## Tests

- Criterion 1: SCRUM-17-T-1 returns { success: true, data: company } when given a name that the mocked 200 response matches, such as "Pacific Coast Rentals LLC". It asserts data has name, company_number, jurisdiction_code and current_status exactly as in the first results.companies[0].company entry, and asserts fetch was called exactly once. It evaluates a company whose current_status is null or missing and asserts it is still returned as-is.

- Criterion 2: SCRUM-17-T-1 returns { success: true, data: null } when given a name for which the mocked 200 response has an empty companies list. It evaluates a body where results or companies is missing entirely and asserts the same result, so the optional chaining never throws.

- Criterion 3: SCRUM-17-T-1 returns { success: true, data: null } without calling fetch when given an invalid or blank query. It evaluates "", " ", 69, undefined, null, and {}, asserts each returns { success: true, data: null }, and asserts fetch was called 0 times.

- Criterion 4: SCRUM-17-T-1 returns the cached result on duplicate normalized queries. It evaluates "Bay Area Student Housing Group", then " bay area STUDENT housing group ", and asserts identical results with fetch called once. It asserts a different name triggers a second fetch, and that a cached empty result (data: null) is also served from cache. It asserts that calling clearCompanyCache() and repeating the same lookup triggers fetch again, for 2 calls total.

- Criterion 5: SCRUM-17-T-1 returns { success: false, error: 'API_KEY_MISSING' } without calling fetch when no key is configured. It evaluates with process.env.OPENCORPORATES_API_KEY unset and no options.apiKey, and with an empty-string env key, and asserts fetch was called 0 times each. It evaluates with both options.apiKey and the env var set, and asserts the request URL contains the options key. It evaluates with only the env var set, and asserts the URL contains the env key.

- Criterion 6: SCRUM-17-T-1 dispatches the request as specified. It asserts the URL starts with https://api.opencorporates.com/v0.4/companies/search, contains jurisdiction_code=us_ca and api_token=, and has the query URL-encoded (e.g., "Smith & Sons Realty" becomes Smith%20%26%20Sons%20Realty). It asserts the fetch init includes an AbortSignal, and that AbortSignal.timeout was called with 5000.

- Criterion 7: SCRUM-17-T-1 returns { success: false, error: 'RATE_LIMITED' } when the mocked response is HTTP 429. It asserts the result is not cached: a follow-up call for the same name after a mocked 200 triggers a second fetch and returns the company.

- Criterion 8: SCRUM-17-T-1 returns { success: false, error } for timeouts and other failures, never throws, and never caches the failure. It evaluates a mocked fetch rejecting with a TimeoutError (and with an AbortError) and asserts 'TIMEOUT'; a mocked HTTP 401 and HTTP 403 and asserts 'UNAUTHORIZED'; a mocked HTTP 404 and asserts 'NOT_FOUND'; a mocked HTTP 500 and HTTP 503 and asserts 'UPSTREAM_ERROR'; a mocked HTTP 200 with a malformed body and asserts 'INVALID_RESPONSE'; and a mocked fetch rejecting with a generic Error and asserts 'NETWORK_ERROR'. For each case it asserts a follow-up call after a mocked 200 triggers a second fetch, proving nothing was cached.
