import crypto from 'crypto';

/**
 * Hashes an Aadhaar number using SHA-256 with a pepper for deduplication.
 * The pepper prevents rainbow table attacks if the database is compromised.
 * Returns a 64-character hex string.
 */
export function hashAadhaar(aadhaarNumber: string): string {
  const pepper = process.env.AADHAAR_HASH_PEPPER;
  if (!pepper) {
    throw new Error('AADHAAR_HASH_PEPPER not set');
  }
  return crypto.createHash('sha256').update(pepper + aadhaarNumber).digest('hex');
}
