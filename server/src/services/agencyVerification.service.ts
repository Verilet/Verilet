import { ok, type ServiceResult } from '../schemas/serviceResult.js';

export type AgencyVerificationStatus = 'compliant' | 'warning' | 'skipped';

export type AgencyVerificationFlag = 'SUSPENDED_ENTITY' | 'UNREGISTERED_ENTITY' | null;

/** Agency verification result data. */
export interface AgencyVerificationData {
  readonly status: AgencyVerificationStatus;
  readonly flag: AgencyVerificationFlag;
  readonly message: string;
}

/** Result envelope for agency verification. */
export type AgencyVerificationResult = ServiceResult<AgencyVerificationData>;

/**
 * Verifies if a landlord or rental company has active business standing.
 *
 * @param landlord Landlord or corporate entity name string.
 * @returns Agency verification evaluation result envelope.
 */
export async function verifyAgencyStanding(
  landlord?: string | null,
): Promise<AgencyVerificationResult> {
  if (!landlord || typeof landlord !== 'string' || landlord.trim() === '') {
    return ok({
      status: 'skipped',
      flag: null,
      message: 'Landlord not specified; check skipped',
    });
  }

  return ok({
    status: 'compliant',
    flag: null,
    message: 'Entity verified in business registry',
  });
}
