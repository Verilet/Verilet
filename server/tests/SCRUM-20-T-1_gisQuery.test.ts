import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  GisQueryInputSchema,
  normalizeAddress,
  evaluateGisQuery,
} from '../src/services/gisQuery.service.js';

/** Builds a JSON Response object for mocking fetch without type assertions. */
function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('SCRUM-20-T-1: GIS Query Service', () => {
  // Criterion 1:
  // A valid Santa Cruz parcel returns compliant and includes parcel details.
  it('[Criterion 1] returns compliant when a parcel is found', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({
        features: [
          {
            attributes: {
              APN: '123456',
              SITEADD: '530 HIGH ST',
              CITY: 'SANTA CRUZ',
              ZIP: '95064',
              USECODE: '101',
              USECDDESC: 'Single Residence',
            },
          },
        ],
      }),
    );
    const result = await evaluateGisQuery({
      address: '530 High St',
    });
    expect(result).toEqual({
      success: true,
      data: {
        status: 'compliant',
        flag: null,
        message: 'Address verified in county parcel records',
        parcel: {
          apn: '123456',
          siteAddress: '530 HIGH ST',
          city: 'SANTA CRUZ',
          zip: '95064',
          useCode: '101',
          useDescription: 'Single Residence',
        },
      },
    });
  });

  // Criterion 2:
  // An address containing an apartment or unit number
  // normalizes cleanly and resolves to the base parcel.
  it('[Criterion 2] removes apartment numbers', () => {
    expect(normalizeAddress('530 High St Apt 4B')).toBe('530 HIGH ST');
  });

  // Criterion 2:
  // Apartment designators containing periods normalize
  // to the base parcel address.
  it('[Criterion 2] removes apartment numbers with periods', () => {
    expect(normalizeAddress('530 High St Apt. 4B')).toBe('530 HIGH ST');
  });

  // Criterion 2:
  // Suite designators containing periods normalize
  // to the base parcel address.
  it('[Criterion 2] removes suite numbers with periods', () => {
    expect(normalizeAddress('530 High St Ste. 100')).toBe('530 HIGH ST');
  });

  // Criterion 2:
  // Suite designators without periods normalize
  // to the base parcel address.
  it('[Criterion 2] removes suite numbers', () => {
    expect(normalizeAddress('530 High St Ste 100')).toBe('530 HIGH ST');
  });

  // Criterion 2:
  // Hash-style unit identifiers with spaces normalize
  // to the base parcel address.
  it('[Criterion 2] removes spaced hash unit identifiers', () => {
    expect(normalizeAddress('530 High St # 12')).toBe('530 HIGH ST');
  });

  // Criterion 2:
  // Hash-style unit identifiers are removed before parcel lookup.
  it('[Criterion 2] removes hash unit identifiers', () => {
    expect(normalizeAddress('530 High St #12')).toBe('530 HIGH ST');
  });

  // Criterion 2:
  // Address capitalization and spacing are normalized
  // before querying GIS records.
  it('[Criterion 2] normalizes whitespace and capitalization', () => {
    expect(normalizeAddress('  530   High   St  ')).toBe('530 HIGH ST');
  });

  // Criterion 2:
  // Apartment designators preceded by commas are removed
  // to normalize to the base parcel address.
  it('[Criterion 2] removes apartment numbers with commas', () => {
    expect(normalizeAddress('530 High St, Apt 4B')).toBe('530 HIGH ST');
  });

  // Criterion 2:
  // Hash-style unit identifiers preceded by commas are removed
  // to normalize to the base parcel address.
  it('[Criterion 2] removes hash unit identifiers with commas', () => {
    expect(normalizeAddress('530 High St, #12')).toBe('530 HIGH ST');
  });

  // Criterion 2:
  // Commas separating street, city, and state are preserved
  // during address normalization.
  it('[Criterion 2] preserves commas between address components', () => {
    expect(normalizeAddress('530 High St, Santa Cruz, CA')).toBe('530 HIGH ST, SANTA CRUZ, CA');
  });

  // Criterion 2:
  // Full street suffixes (e.g., Street, Avenue) are abbreviated to USPS
  // standard suffixes to match Santa Cruz County GIS SITEADD records.
  it('[Criterion 2] abbreviates full street suffixes to match county GIS records', () => {
    expect(normalizeAddress('530 High Street, Santa Cruz, CA')).toBe('530 HIGH ST, SANTA CRUZ, CA');
    expect(normalizeAddress('100 Ocean Avenue, Santa Cruz, CA')).toBe(
      '100 OCEAN AVE, SANTA CRUZ, CA',
    );
    expect(normalizeAddress('100 Street Road')).toBe('100 STREET RD');
  });

  // Criterion 2:
  // Unit designators between street and city preserve the city, state, and ZIP.
  it('[Criterion 2] preserves city, state, and ZIP when unit precedes them', () => {
    expect(normalizeAddress('530 High St, Apt 2, Santa Cruz, CA 95060')).toBe(
      '530 HIGH ST, SANTA CRUZ, CA 95060',
    );
    expect(normalizeAddress('530 High St, #2, Santa Cruz, CA')).toBe('530 HIGH ST, SANTA CRUZ, CA');
  });

  it('[Criterion 1] parses street, city, state, and ZIP even when commas are omitted', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      Promise.resolve(
        jsonResponse({
          features: [
            {
              attributes: {
                APN: '001-141-35',
                SITEADD: '530 HIGH ST',
                SITCITY: 'SANTA CRUZ',
                SITZIP: '95060-2643',
                ASRUSECD: '020',
                USECDDESC: '020-SINGLE RESIDENCE',
              },
            },
          ],
        }),
      ),
    );

    const result = await evaluateGisQuery({ address: '530 High Street Santa Cruz CA 95060' });
    const requestedUrl = new URL(String(fetchSpy.mock.calls[0]?.[0]));
    expect(requestedUrl.searchParams.get('where')).toBe(
      "(SITEADD = '530 HIGH ST' OR SITEADD LIKE '530 HIGH ST %') AND SITZIP LIKE '95060%'",
    );
    expect(result.success && result.data.status).toBe('compliant');

    const zipBeforeState = await evaluateGisQuery({
      address: '530 High St Santa Cruz 95060 CA',
    });
    const zipBeforeStateUrl = new URL(String(fetchSpy.mock.calls[1]?.[0]));
    expect(zipBeforeStateUrl.searchParams.get('where')).toBe(
      "(SITEADD = '530 HIGH ST' OR SITEADD LIKE '530 HIGH ST %') AND SITZIP LIKE '95060%'",
    );
    expect(zipBeforeState.success && zipBeforeState.data.status).toBe('compliant');
  });

  // Criterion 4:
  // City-only and out-of-county addresses are skipped instead of flagging UNVERIFIED_ADDRESS.
  it('[Criterion 4] returns skipped for city-only addresses without a street number', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const result = await evaluateGisQuery({ address: 'Santa Cruz, CA' });
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(result).toEqual({
      success: true,
      data: {
        status: 'skipped',
        flag: null,
        message: 'Address does not include a street number; check skipped',
        parcel: null,
      },
    });
  });

  it('[Criterion 4] returns skipped for out-of-county addresses (e.g. San Jose)', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const result = await evaluateGisQuery({ address: '123 Main St, San Jose, CA 95112' });
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(result).toEqual({
      success: true,
      data: {
        status: 'skipped',
        flag: null,
        message: 'Address is outside Santa Cruz County; county GIS check skipped',
        parcel: null,
      },
    });

    const noCommaNoZip = await evaluateGisQuery({ address: '123 Main St San Jose CA' });
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(noCommaNoZip).toEqual({
      success: true,
      data: {
        status: 'skipped',
        flag: null,
        message: 'Address is outside Santa Cruz County; county GIS check skipped',
        parcel: null,
      },
    });
  });

  // Requirement 2:
  // Zod schema accepts valid address payloads.
  it('[Requirement 2] schema accepts string addresses', () => {
    expect(
      GisQueryInputSchema.safeParse({
        address: '530 High St',
      }).success,
    ).toBe(true);
  });

  // Requirement 2:
  // Zod schema accepts null addresses.
  it('[Requirement 2] schema accepts null addresses', () => {
    expect(
      GisQueryInputSchema.safeParse({
        address: null,
      }).success,
    ).toBe(true);
  });

  // Criterion 3:
  // Non-existent addresses return warning and UNVERIFIED_ADDRESS.
  it('[Criterion 3] returns warning when no parcel is found', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({
        features: [],
      }),
    );
    const result = await evaluateGisQuery({
      address: '999 Fake Street',
    });
    expect(result).toEqual({
      success: true,
      data: {
        status: 'warning',
        flag: 'UNVERIFIED_ADDRESS',
        message:
          'Address could not be verified in Santa Cruz County records. Please double-check that the address was entered correctly.',
        parcel: null,
      },
    });
  });

  // Criterion 4:
  // Missing address inputs return skipped status.
  it('[Criterion 4] returns skipped when input is undefined', async () => {
    const result = await evaluateGisQuery();
    expect(result).toEqual({
      success: true,
      data: {
        status: 'skipped',
        flag: null,
        message: 'Address not specified; check skipped',
        parcel: null,
      },
    });
  });

  // Criterion 4:
  // Null addresses return skipped status.
  it('[Criterion 4] returns skipped when address is null', async () => {
    const result = await evaluateGisQuery({
      address: null,
    });
    expect(result).toEqual({
      success: true,
      data: {
        status: 'skipped',
        flag: null,
        message: 'Address not specified; check skipped',
        parcel: null,
      },
    });
  });

  // Criterion 4:
  // Empty addresses return skipped status.
  it('[Criterion 4] returns skipped when address is empty', async () => {
    const result = await evaluateGisQuery({
      address: '',
    });
    expect(result).toEqual({
      success: true,
      data: {
        status: 'skipped',
        flag: null,
        message: 'Address not specified; check skipped',
        parcel: null,
      },
    });
  });

  // Criterion 4:
  // Whitespace-only addresses return skipped status.
  it('[Criterion 4] returns skipped when address is whitespace only', async () => {
    const result = await evaluateGisQuery({
      address: '     ',
    });
    expect(result).toEqual({
      success: true,
      data: {
        status: 'skipped',
        flag: null,
        message: 'Address not specified; check skipped',
        parcel: null,
      },
    });
  });

  // Criterion 5:
  // HTTP 4xx/5xx responses return GIS_SERVICE_UNAVAILABLE.
  it('[Criterion 5] returns skipped when GIS service returns an HTTP error', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 500 }));
    const result = await evaluateGisQuery({
      address: '530 High St',
    });
    expect(result).toEqual({
      success: true,
      data: {
        status: 'skipped',
        flag: 'GIS_SERVICE_UNAVAILABLE',
        message: 'County GIS service timed out or unavailable; check skipped',
        parcel: null,
      },
    });
  });

  // Criterion 5:
  // Network failures and timeout scenarios return GIS_SERVICE_UNAVAILABLE.
  it('[Criterion 5] returns skipped when GIS service throws an error', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('timeout'));
    const result = await evaluateGisQuery({
      address: '530 High St',
    });
    expect(result).toEqual({
      success: true,
      data: {
        status: 'skipped',
        flag: 'GIS_SERVICE_UNAVAILABLE',
        message: 'County GIS service timed out or unavailable; check skipped',
        parcel: null,
      },
    });
  });

  // Criterion 5:
  // ArcGIS error payloads are treated as GIS service outages
  // and return GIS_SERVICE_UNAVAILABLE.
  it('[Criterion 5] returns skipped when GIS returns an error payload', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({
        error: {
          code: 500,
        },
      }),
    );
    const result = await evaluateGisQuery({
      address: '530 High St',
    });
    expect(result).toEqual({
      success: true,
      data: {
        status: 'skipped',
        flag: 'GIS_SERVICE_UNAVAILABLE',
        message: 'County GIS service timed out or unavailable; check skipped',
        parcel: null,
      },
    });
  });

  // Criterion 1:
  // Queries real Santa Cruz County ArcGIS field names (SITCITY, SITZIP, ASRUSECD)
  // and strips city/state suffix from the SITEADD LIKE clause.
  it('[Criterion 1] queries real ArcGIS fields and street-only SITEADD', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      Promise.resolve(
        jsonResponse({
          features: [
            {
              attributes: {
                APN: '001-141-35',
                SITEADD: '530 HIGH ST',
                SITCITY: 'SANTA CRUZ',
                SITZIP: '95060-2643',
                ASRUSECD: '020',
                USECDDESC: '020-SINGLE RESIDENCE',
              },
            },
          ],
        }),
      ),
    );

    const result = await evaluateGisQuery({
      address: '530 High St, Santa Cruz, CA',
    });

    const requestedUrl = new URL(String(fetchSpy.mock.calls[0]?.[0]));
    expect(requestedUrl.searchParams.get('outFields')).toBe(
      'APN,SITEADD,SITCITY,SITZIP,ASRUSECD,USECDDESC',
    );
    expect(requestedUrl.searchParams.get('where')).toBe(
      "(SITEADD = '530 HIGH ST' OR SITEADD LIKE '530 HIGH ST %') AND SITCITY = 'SANTA CRUZ'",
    );
    expect(result).toEqual({
      success: true,
      data: {
        status: 'compliant',
        flag: null,
        message: 'Address verified in county parcel records',
        parcel: {
          apn: '001-141-35',
          siteAddress: '530 HIGH ST',
          city: 'SANTA CRUZ',
          zip: '95060-2643',
          useCode: '020',
          useDescription: '020-SINGLE RESIDENCE',
        },
      },
    });
  });

  // Criterion 6:
  // Non-string address values are rejected cleanly.
  it('[Criterion 6] schema rejects non-string address values', () => {
    expect(
      GisQueryInputSchema.safeParse({
        address: 123,
      }).success,
    ).toBe(false);
  });

  // Criterion 6:
  // Invalid address input types are rejected with success:false.
  it('[Criterion 6] rejects invalid address input values', async () => {
    const result = await evaluateGisQuery({
      address: 123,
    } as unknown as Record<string, unknown>);
    expect(result).toEqual({
      success: false,
      error: 'Invalid address input value',
    });
  });
});
