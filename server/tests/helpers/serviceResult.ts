import type { ServiceResult } from '../../src/schemas/serviceResult.js';

/**
 * Returns a successful envelope's data, failing the test if it is a failure envelope.
 *
 * @param result A service result envelope.
 * @returns The envelope's data.
 */
export function dataOf<T>(result: ServiceResult<T>): T {
  if (!result.success) {
    throw new Error(`Expected a successful result, got: ${result.error}`);
  }
  return result.data;
}
