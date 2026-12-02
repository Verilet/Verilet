import { z } from 'zod';

/** Schema for a valid input. */
export const GisQueryInputSchema = z.object({
  /** Accepts a string or null or undefined. */
  address: z.string().nullish(),
});

/** Automatically derives the TypeScript input type from GisQueryInputSchema. */
export type GisQueryInput = z.infer<typeof GisQueryInputSchema>;

/** Result classification returned by the GIS service. */
export type GisStatus = 'compliant' | 'warning' | 'skipped';

/** GIS-related warning flags. */
export type GisFlag = 'UNVERIFIED_ADDRESS' | 'GIS_SERVICE_UNAVAILABLE';

/** Santa Cruz County assessor parcel MapServer endpoint. */
const GIS_QUERY_URL =
  'https://sccgis.santacruzcountyca.gov/server/rest/services/data/MapServer/2/query';

/** Parcel information returned from county GIS records. */
export interface GisParcel {
  /** Assessor parcel number. */
  readonly apn: string;
  /** Standardized property address. */
  readonly siteAddress: string;
  /** Parcel city. */
  readonly city: string;
  /** Parcel zip. */
  readonly zip: string;
  /** Assessor use code. */
  readonly useCode: string;
  /** Assessor use description. */
  readonly useDescription: string;
}

/** GIS verification result details. */
export interface GisQueryData {
  /** Compliance status. */
  readonly status: GisStatus;
  /** Warning flag. */
  readonly flag: GisFlag | null;
  /** Readable explanation of result. */
  readonly message: string;
  /** Parcel details if match is found. */
  readonly parcel: GisParcel | null;
}

/** ArcGIS parcel attributes returned by Santa Cruz County. */
interface GisFeatureAttributes {
  APN?: string;
  SITEADD?: string;
  SITCITY?: string;
  SITZIP?: string;
  ASRUSECD?: string;
  CITY?: string;
  ZIP?: string;
  USECODE?: string;
  USECDDESC?: string;
}
/** Individual ArcGIS feature record. */
interface GisFeature {
  attributes?: GisFeatureAttributes;
}
/** ArcGIS query response payload. */
interface GisApiResponse {
  features?: GisFeature[];
  error?: unknown;
}

/** JSON envelope returned by the GIS query service. */
export type GisQueryResult =
  | {
      readonly success: true;
      readonly data: GisQueryData;
    }
  | {
      readonly success: false;
      readonly error: string;
    };

/**
 * Removes apartment, suite, unit, and/or similar designators so
 * parcel matching is performed on base address.
 *
 * @param address Address to normalize.
 * @return Address without unit designators.
 */
function stripUnitDesignator(address: string): string {
  return address.replace(/,?\s+(APT\.?|APARTMENT|UNIT|STE\.?|SUITE)\s+\S+.*$/i, '').trim();
}

/**
 * Removes hash-style unit identifiers
 * "123 High St #42" becomes "123 High St".
 *
 * @param address Address to normalize.
 * @return Address without hash-style unit identifiers.
 */
function stripHashUnit(address: string): string {
  return address.replace(/,?\s+#\s*\S+.*$/i, '').trim();
}

/** Santa Cruz County 5-digit ZIP codes. */
const SANTA_CRUZ_ZIPS = new Set([
  '95001',
  '95003',
  '95005',
  '95006',
  '95007',
  '95010',
  '95017',
  '95018',
  '95019',
  '95033',
  '95041',
  '95060',
  '95061',
  '95062',
  '95063',
  '95064',
  '95065',
  '95066',
  '95067',
  '95073',
  '95076',
  '95077',
]);

/** Santa Cruz County cities and unincorporated communities. */
const SANTA_CRUZ_CITIES = new Set([
  'SANTA CRUZ',
  'CAPITOLA',
  'SOQUEL',
  'APTOS',
  'WATSONVILLE',
  'SCOTTS VALLEY',
  'FELTON',
  'BEN LOMOND',
  'BOULDER CREEK',
  'BROOKDALE',
  'DAVENPORT',
  'FREEDOM',
  'LA SELVA BEACH',
  'MOUNT HERMON',
  'CORRALITOS',
  'BONNY DOON',
  'PAJARO',
  'ROYAL OAKS',
]);

/** Matches a standalone unit-only comma segment (e.g. "Apt 2", "#12"). */
const UNIT_ONLY_SEGMENT_RE = /^(?:APT\.?|APARTMENT|UNIT|STE\.?|SUITE|#)\s*\S+.*$/i;

/** Parsed street, city, and 5-digit ZIP extracted from a normalized address. */
interface ParsedAddressParts {
  street: string;
  city: string | null;
  zip: string | null;
}

/**
 * Splits a normalized address into street, optional city, and optional 5-digit ZIP.
 *
 * @param normalizedAddress Uppercase normalized address string.
 * @return Parsed address components.
 */
function parseAddressParts(normalizedAddress: string): ParsedAddressParts {
  const segments = normalizedAddress
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  let street = segments[0] ?? '';
  const zipMatch = normalizedAddress.match(/\b(\d{5})(?:-\d{4})?\b/);
  const zip = zipMatch ? zipMatch[1] : null;

  let city: string | null = null;
  if (segments.length >= 2) {
    // Strip trailing state/ZIP tokens if someone wrote "Santa Cruz CA 95060" without a second comma.
    const candidate = segments[1]
      .replace(/\s+(?:CA|CALIFORNIA)\b.*$/i, '')
      .replace(/\s+\d{5}(?:-\d{4})?$/, '')
      .trim();
    if (candidate && !/^(?:CA|CALIFORNIA|\d{5})$/i.test(candidate)) {
      city = candidate;
    }
  } else if (street) {
    // Handle comma-less addresses like "530 High St Santa Cruz CA 95060" or "530 High St Santa Cruz 95060 CA".
    let stripped = street;
    let strippedLocality = false;
    while (/\s+(?:CA|CALIFORNIA|\d{5}(?:-\d{4})?)$/.test(stripped)) {
      stripped = stripped.replace(/\s+(?:CA|CALIFORNIA|\d{5}(?:-\d{4})?)$/, '').trim();
      strippedLocality = true;
    }
    for (const scCity of SANTA_CRUZ_CITIES) {
      if (stripped.endsWith(` ${scCity}`)) {
        city = scCity;
        stripped = stripped.slice(0, -scCity.length).trim();
        break;
      }
    }
    // If state/ZIP was stripped and the remaining text has words after a street suffix, treat those as the city.
    if (!city && strippedLocality) {
      const suffixMatch = stripped.match(
        /^(.+?\b(?:ST|AVE|RD|DR|BLVD|LN|CT|PL|WAY|CIR|TER|TRL|PKWY|HWY|ALY|STREET|AVENUE|ROAD|DRIVE|BOULEVARD|LANE|COURT|PLACE|CIRCLE|TERRACE|TRAIL|PARKWAY|HIGHWAY|ALLEY))\s+([A-Z][A-Z\s]+)$/,
      );
      if (suffixMatch) {
        stripped = suffixMatch[1].trim();
        city = suffixMatch[2].trim();
      }
    }
    street = abbreviateStreetSuffix(stripped);
  }

  return { street, city, zip };
}

/**
 * Checks whether a parsed address is within Santa Cruz County when city or ZIP is provided.
 * Addresses without city or ZIP are assumed to be local candidates and queried normally.
 *
 * @param parts Parsed address components.
 * @return True if in Santa Cruz County or no locality was given; false if clearly out-of-county.
 */
function isSantaCruzCountyCandidate(parts: ParsedAddressParts): boolean {
  if (parts.zip) {
    return SANTA_CRUZ_ZIPS.has(parts.zip);
  }
  if (parts.city) {
    return SANTA_CRUZ_CITIES.has(parts.city);
  }
  return true;
}

/**
 * Builds the ArcGIS query URL for parsed address components.
 * Uses exact/prefix street matching instead of `%...%` substring wildcards so partial
 * inputs like "130 m" do not match unrelated parcels.
 *
 * @param parts Parsed address components.
 * @return Fully constructed ArcGIS query URL.
 */
function buildQueryUrl(parts: ParsedAddressParts): string {
  const escapedStreet = parts.street.replace(/'/g, "''");
  const clauses = [`(SITEADD = '${escapedStreet}' OR SITEADD LIKE '${escapedStreet} %')`];
  if (parts.zip) {
    clauses.push(`SITZIP LIKE '${parts.zip}%'`);
  } else if (parts.city) {
    const escapedCity = parts.city.replace(/'/g, "''");
    clauses.push(`SITCITY = '${escapedCity}'`);
  }
  const params = new URLSearchParams({
    where: clauses.join(' AND '),
    outFields: 'APN,SITEADD,SITCITY,SITZIP,ASRUSECD,USECDDESC',
    returnGeometry: 'false',
    f: 'json',
  });
  return `${GIS_QUERY_URL}?${params.toString()}`;
}

/** USPS-style street suffix abbreviations used by Santa Cruz County GIS SITEADD records. */
const STREET_SUFFIX_ABBREVIATIONS: Record<string, string> = {
  ALLEY: 'ALY',
  AVENUE: 'AVE',
  BOULEVARD: 'BLVD',
  CIRCLE: 'CIR',
  COURT: 'CT',
  DRIVE: 'DR',
  HIGHWAY: 'HWY',
  LANE: 'LN',
  PARKWAY: 'PKWY',
  PLACE: 'PL',
  ROAD: 'RD',
  STREET: 'ST',
  TERRACE: 'TER',
  TRAIL: 'TRL',
};

/**
 * Normalizes the trailing street suffix on the street-address segment
 * (e.g., "530 HIGH STREET" -> "530 HIGH ST") while leaving earlier
 * street-name words untouched (e.g., "100 STREET ROAD" -> "100 STREET RD").
 *
 * @param streetSegment Uppercase street portion before any comma.
 * @return Street segment with trailing suffix abbreviated.
 */
function abbreviateStreetSuffix(streetSegment: string): string {
  const words = streetSegment
    .split(' ')
    .filter(Boolean)
    .map((word) => word.replace(/\.+$/, ''));
  if (words.length < 2) {
    return words.join(' ');
  }
  const lastIndex = words.length - 1;
  const abbreviated = STREET_SUFFIX_ABBREVIATIONS[words[lastIndex]];
  if (abbreviated) {
    words[lastIndex] = abbreviated;
  }
  return words.join(' ');
}

/**
 * Normalizes address for GIS parcel lookup
 * "123 High St #42" becomes "123 HIGH ST"
 * "123 High St Apt 3B" becomes "123 HIGH ST"
 * "123   High      St " becomes "123 HIGH ST".
 *
 * @param address Address to normalize.
 * @return Uppercase normalized parcel-searchable address.
 */
export function normalizeAddress(address: string): string {
  const segments = address
    .split(',')
    .map((segment) => segment.replace(/\s+/g, ' ').trim())
    .filter((segment) => segment.length > 0 && !UNIT_ONLY_SEGMENT_RE.test(segment));
  if (segments.length === 0) {
    return '';
  }
  const [rawStreet, ...restSegments] = segments;
  const cleanedStreet = stripHashUnit(stripUnitDesignator(rawStreet)).toUpperCase();
  const normalizedStreet = abbreviateStreetSuffix(cleanedStreet);
  const restNormalized = restSegments.map((segment) => segment.toUpperCase());
  return restNormalized.length > 0
    ? `${normalizedStreet}, ${restNormalized.join(', ')}`
    : normalizedStreet;
}

/** Return when an address is missing and GIS check cannot be done. */
const SKIPPED_RESULT: GisQueryResult = Object.freeze({
  success: true,
  data: Object.freeze({
    status: 'skipped',
    flag: null,
    message: 'Address not specified; check skipped',
    parcel: null,
  }),
});

/** Return when the county GIS service is unavailable. */
const GIS_SERVICE_UNAVAILABLE_RESULT: GisQueryResult = Object.freeze({
  success: true,
  data: Object.freeze({
    status: 'skipped',
    flag: 'GIS_SERVICE_UNAVAILABLE',
    message: 'County GIS service timed out or unavailable; check skipped',
    parcel: null,
  }),
});

/**
 * Evaluates a listing address against Santa Cruz county GIS records.
 *
 * @param input Address information to evaluate.
 * @return GIS verification results.
 */
export async function evaluateGisQuery(input?: GisQueryInput | null): Promise<GisQueryResult> {
  // Handle omitted, null, or undefined input
  if (input == null) {
    return SKIPPED_RESULT;
  }
  // Validate input shape
  const validation = GisQueryInputSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: 'Invalid address input value',
    };
  }
  const { address } = validation.data;
  // Handle empty, null, or whitespace address
  if (address == null || address.trim() === '') {
    return SKIPPED_RESULT;
  }
  const normalizedAddress = normalizeAddress(address);
  const parts = parseAddressParts(normalizedAddress);
  if (!/^\d+\b/.test(parts.street)) {
    return {
      success: true,
      data: {
        status: 'skipped',
        flag: null,
        message: 'Address does not include a street number; check skipped',
        parcel: null,
      },
    };
  }
  if (!isSantaCruzCountyCandidate(parts)) {
    return {
      success: true,
      data: {
        status: 'skipped',
        flag: null,
        message: 'Address is outside Santa Cruz County; county GIS check skipped',
        parcel: null,
      },
    };
  }
  const queryUrl = buildQueryUrl(parts);
  try {
    const response = await fetch(queryUrl, {
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      return GIS_SERVICE_UNAVAILABLE_RESULT;
    }
    const result = (await response.json()) as GisApiResponse;
    if (result.error || !result.features) {
      return GIS_SERVICE_UNAVAILABLE_RESULT;
    }
    const feature = result.features[0];
    if (!feature?.attributes) {
      return {
        success: true,
        data: {
          status: 'warning',
          flag: 'UNVERIFIED_ADDRESS',
          message:
            'Address could not be verified in Santa Cruz County records. Please double-check that the address was entered correctly.',
          parcel: null,
        },
      };
    }
    const attrs = feature.attributes;
    return {
      success: true,
      data: {
        status: 'compliant',
        flag: null,
        message: 'Address verified in county parcel records',
        parcel: {
          apn: attrs.APN ?? '',
          siteAddress: attrs.SITEADD ?? '',
          city: attrs.SITCITY ?? attrs.CITY ?? '',
          zip: attrs.SITZIP ?? attrs.ZIP ?? '',
          useCode: attrs.ASRUSECD ?? attrs.USECODE ?? '',
          useDescription: attrs.USECDDESC ?? '',
        },
      },
    };
  } catch {
    return GIS_SERVICE_UNAVAILABLE_RESULT;
  }
}
