import type { ZodError } from 'zod';

/**
 * Standard result envelope returned by every evaluation worker service.
 *
 * Workers return a failure instead of throwing for problems they expect (invalid input, a timeout,
 * an upstream outage), so callers handle every worker the same way. A thrown error means a bug; the
 * orchestrator turns it into `WORKER_FAILED_FALLBACK`.
 *
 * `T` is the worker's own result data, which differs per worker. `E` narrows `error` for workers
 * that report specific error codes.
 */
export type ServiceResult<T, E extends string = string> = ServiceSuccess<T> | ServiceFailure<E>;

/** Successful worker result carrying the worker's own data. */
export interface ServiceSuccess<T> {
  readonly success: true;
  readonly data: T;
}

/** Failed worker result. */
export interface ServiceFailure<E extends string = string> {
  readonly success: false;
  /** Short description or error code explaining why the worker could not produce a result. */
  readonly error: E;
  /** Optional extra detail, such as the specific validation issue. */
  readonly details?: string;
}

/**
 * Wraps a worker's data in a successful {@link ServiceResult}.
 *
 * @param data The worker's result data.
 * @returns A success envelope.
 */
export function ok<T>(data: T): ServiceSuccess<T> {
  return { success: true, data };
}

/**
 * Creates a failed {@link ServiceResult}.
 *
 * @param error Short description or error code.
 * @param details Optional extra detail.
 * @returns A failure envelope.
 */
export function fail<E extends string>(error: E, details?: string): ServiceFailure<E> {
  return details === undefined ? { success: false, error } : { success: false, error, details };
}

/**
 * Creates a failed {@link ServiceResult} for input that failed Zod validation, with the first
 * validation issue as its detail.
 *
 * @param error Short description or error code.
 * @param zodError The error from a failed `safeParse`.
 * @returns A failure envelope.
 */
export function invalidInput<E extends string>(error: E, zodError: ZodError): ServiceFailure<E> {
  return fail(error, zodError.issues[0]?.message);
}
