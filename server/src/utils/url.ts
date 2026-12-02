/**
 * Parses a string as an http or https URL.
 *
 * @param rawUrl The URL to parse.
 * @return The parsed URL, or null if it is not a valid http or https URL.
 */
export function parseHttpUrl(rawUrl: string): URL | null {
  try {
    const url = new URL(rawUrl);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
}
