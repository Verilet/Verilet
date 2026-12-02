import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  clearCompanyCache,
  fetchCaliforniaCompany,
} from '../src/services/openCorporatesClient.service.js';

const fakeCompanyRecord = {
  name: 'IRVINE BAY-AREA RENTALS LLC',
  company_number: 'C2271809',
  current_status: 'Active',
  jurisdiction_code: 'us_ca',
};

const buildJSONBody = (record: unknown) => ({
  results: { companies: record ? [{ company: record }] : [] },
});

const buildJsonRes = async (payload: unknown, status = 200) =>
  new Response(JSON.stringify(payload), { status });

let mockFetch: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  clearCompanyCache();
  vi.stubEnv('OPENCORPORATES_API_KEY', 'fake-api-key-789');
  mockFetch = vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(() => Promise.reject(new Error('A fetch was called without a mock')));
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('[Criterion 1] Sample Test for successful 200 response: Matching CompanyData Test', () => {
  it('[Criterion 1] returns the first company record and fetch is called once', async () => {
    mockFetch.mockImplementation(() => buildJsonRes(buildJSONBody(fakeCompanyRecord)));
    const testResult = await fetchCaliforniaCompany('IRVINE BAY-AREA RENTALS LLC');
    expect(testResult).toEqual({ success: true, data: fakeCompanyRecord });
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('[Criterion 1] returns the company as-is when current_status field is null', async () => {
    const nullCompanyRecord = { ...fakeCompanyRecord, current_status: null };
    mockFetch.mockImplementation(() => buildJsonRes(buildJSONBody(nullCompanyRecord)));
    expect(await fetchCaliforniaCompany('non-sense llc')).toEqual({
      success: true,
      data: nullCompanyRecord,
    });
  });
});

describe('[Criterion 2] Sample Test for successful 200 response: Empty Company Data Test', () => {
  it.each([[{}], [buildJSONBody(null)], [{ results: {} }]])(
    '[Criterion 2] null is returned for %j',
    async (payload) => {
      mockFetch.mockImplementation(() => buildJsonRes(payload));
      const testResult = await fetchCaliforniaCompany('Netnobody LLC');
      expect(testResult).toEqual({ success: true, data: null });
    },
  );
});

describe('[Criterion 3] Sample Test for invalid or blank query', () => {
  it.each(['', '   ', 69, undefined, null, {}])(
    '[Criterion 3] Fetch is skipped for %j',
    async (query) => {
      const testResult = await fetchCaliforniaCompany(query as never);
      expect(testResult).toEqual({ success: true, data: null });
      expect(mockFetch).not.toHaveBeenCalled();
    },
  );
});

describe('[Criterion 4] Sample Test for duplicate calls for same name', () => {
  it('[Criterion 4] Normalized duplicates from the cache are served', async () => {
    mockFetch.mockImplementation(() => buildJsonRes(buildJSONBody(fakeCompanyRecord)));
    const resultA = await fetchCaliforniaCompany('IRVINE BAY-AREA RENTALS LLC');
    const resultB = await fetchCaliforniaCompany('irvine bay-area RENTALS llc');
    expect(resultB).toEqual(resultA);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('[Criterion 4] Empty results are cached, different names are fetched, refetches after clear', async () => {
    mockFetch.mockImplementation(() => buildJsonRes(buildJSONBody(null)));

    await fetchCaliforniaCompany('irvine bay-area RENTALS llc');
    await fetchCaliforniaCompany('irvine bay-area RENTALS llc');
    expect(mockFetch).toHaveBeenCalledTimes(1);

    await fetchCaliforniaCompany('MiyagiDo Housing Inc');
    expect(mockFetch).toHaveBeenCalledTimes(2);

    clearCompanyCache();
    await fetchCaliforniaCompany('irvine bay-area RENTALS llc');
    expect(mockFetch).toHaveBeenCalledTimes(3);
  });
});

describe('[Criterion 5] Sample Test for Missing API Key', () => {
  it.each([undefined, ''])(
    '[Criterion 5] Without fetching, API_KEY_MISSING is returned for env=%j',
    async (val) => {
      vi.stubEnv('OPENCORPORATES_API_KEY', val as string);
      expect(await fetchCaliforniaCompany('IRVINE BAY-AREA RENTALS LLC')).toEqual({
        success: false,
        error: 'API_KEY_MISSING',
      });
      expect(mockFetch).not.toHaveBeenCalled();
    },
  );

  it('[Criterion 5] options.apiKey is preferred over env variable', async () => {
    mockFetch.mockImplementation(() => buildJsonRes(buildJSONBody(null)));
    await fetchCaliforniaCompany('IRVINE BAY-AREA RENTALS LLC', { apiKey: 'fake-api-key' });
    const url = new URL(String(mockFetch.mock.calls[0][0]));
    expect(url.searchParams.get('api_token')).toEqual('fake-api-key');
  });

  it('[Criterion 5] env key is used when options.apiKey is not given', async () => {
    mockFetch.mockImplementation(() => buildJsonRes(buildJSONBody(null)));
    await fetchCaliforniaCompany('IRVINE BAY-AREA RENTALS LLC');
    const url = new URL(String(mockFetch.mock.calls[0][0]));
    expect(url.searchParams.get('api_token')).toEqual('fake-api-key-789');
  });
});

describe('[Criterion 6] Sample Test for Exact Request Construction', () => {
  it('[Criterion 6] URL is built and a 5000ms signal is passed', async () => {
    const timeOut = vi.spyOn(AbortSignal, 'timeout');
    mockFetch.mockImplementation(() => buildJsonRes(buildJSONBody(null)));
    await fetchCaliforniaCompany('Cruz & Tustin Realty');
    const [url, init] = mockFetch.mock.calls[0];
    expect(String(url)).toContain('q=Cruz%20%26%20Tustin%20Realty');
    const parsedURL = new URL(String(url));
    expect(parsedURL.origin + parsedURL.pathname).toBe(
      'https://api.opencorporates.com/v0.4/companies/search',
    );
    expect(parsedURL.searchParams.get('jurisdiction_code')).toBe('us_ca');
    expect((init as RequestInit).signal).toBeInstanceOf(AbortSignal);
    expect(timeOut).toHaveBeenCalledWith(5000);
  });
});

describe('[Criterion 7] Sample Test for HTTP 429 Rate Limit', () => {
  it('[Criterion 7] RATE_LIMITED is returned and is not cached', async () => {
    mockFetch.mockImplementation(() => buildJsonRes({}, 429));
    const testResult = await fetchCaliforniaCompany('IRVINE BAY-AREA RENTALS LLC');
    expect(testResult).toEqual({ success: false, error: 'RATE_LIMITED' });
    mockFetch.mockImplementation(() => buildJsonRes(buildJSONBody(fakeCompanyRecord)));
    const testResult2 = await fetchCaliforniaCompany('IRVINE BAY-AREA RENTALS LLC');
    expect(testResult2).toEqual({ success: true, data: fakeCompanyRecord });
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });
});

describe('[Criterion 8] Sample Test for Timeout and Error Handling', () => {
  it.each([
    ['HTTP 500', () => buildJsonRes({}, 500), 'UPSTREAM_ERROR'],
    ['HTTP 503', () => buildJsonRes({}, 503), 'UPSTREAM_ERROR'],
    ['HTTP 404', () => buildJsonRes({}, 404), 'NOT_FOUND'],
    ['HTTP 401', () => buildJsonRes({}, 401), 'UNAUTHORIZED'],
    ['HTTP 403', () => buildJsonRes({}, 403), 'UNAUTHORIZED'],
    [
      'Invalid 200 body',
      () => buildJsonRes({ results: { companies: [{ company: { name: 789 } }] } }),
      'INVALID_RESPONSE',
    ],
    ['AbortError', () => Promise.reject(new DOMException('Aborted.', 'AbortError')), 'TIMEOUT'],
    ['TimeoutError', () => Promise.reject(new DOMException('Timeout.', 'TimeoutError')), 'TIMEOUT'],
    [
      'Network Error',
      () => Promise.reject(new Error('Network error has occurred.')),
      'NETWORK_ERROR',
    ],
  ])(
    '[Criterion 8] %s returns %s and does not throw or cache',
    async (_, mocksBehavior, expectedError) => {
      mockFetch.mockImplementation(mocksBehavior as never);
      const testResult = await fetchCaliforniaCompany('IRVINE BAY-AREA RENTALS LLC');
      expect(testResult).toEqual({ success: false, error: expectedError });
      mockFetch.mockImplementation(() => buildJsonRes(buildJSONBody(fakeCompanyRecord)));
      await fetchCaliforniaCompany('IRVINE BAY-AREA RENTALS LLC');
      expect(mockFetch).toHaveBeenCalledTimes(2);
    },
  );
});
