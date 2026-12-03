import type { z } from 'zod';
import { readClientEnv } from './env';

/** Default client timeout in milliseconds for backend API requests. */
export const API_TIMEOUT_MS = 10_000;

/** An API answer that wasn't a success, with its HTTP status. */
export class ApiError extends Error {
  /** The HTTP status, e.g. 404. */
  readonly status: number;

  /**
   * @param message What went wrong.
   * @param status The HTTP status, e.g. 404.
   */
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * Sends a GET request to the backend API with a standard timeout and validates the parsed JSON
 * response against a Zod schema.
 *
 * @param path API route path starting with `/` (e.g., `/api/shares/abc`).
 * @param responseSchema Zod schema validating the parsed response payload.
 * @param timeoutMs How long to wait before giving up.
 * @returns Parsed and validated response data.
 * @throws {ApiError} When the HTTP response is non-2xx.
 * @throws {Error} When the request times out or fails schema validation.
 */
export async function getJson<T>(
  path: string,
  responseSchema: z.ZodType<T>,
  timeoutMs: number = API_TIMEOUT_MS,
): Promise<T> {
  const response = await fetch(`${readClientEnv().apiUrl}${path}`, {
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) {
    throw new ApiError(`Request to ${path} failed with HTTP ${response.status}`, response.status);
  }
  const rawJson: unknown = await response.json();
  return responseSchema.parse(rawJson);
}

/**
 * Dispatches a JSON POST request to the backend API with a standard timeout
 * and validates the parsed JSON response against a Zod schema.
 *
 * @param path API route path starting with `/` (e.g., `/api/evaluate`).
 * @param body Request payload to serialize as JSON.
 * @param responseSchema Zod schema validating the parsed response payload.
 * @param timeoutMs How long to wait before giving up.
 * @returns Parsed and validated response data.
 * @throws {ApiError} When the HTTP response is non-2xx.
 * @throws {Error} When the request times out or fails schema validation.
 */
export async function postJson<T>(
  path: string,
  body: unknown,
  responseSchema: z.ZodType<T>,
  timeoutMs: number = API_TIMEOUT_MS,
): Promise<T> {
  const endpoint = `${readClientEnv().apiUrl}${path}`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!response.ok) {
    throw new ApiError(`Request to ${path} failed with HTTP ${response.status}`, response.status);
  }

  const rawJson: unknown = await response.json();
  return responseSchema.parse(rawJson);
}
