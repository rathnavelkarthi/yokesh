import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;

function getEncryptionKey(): Buffer {
  const key = process.env.AADHAAR_ENCRYPTION_KEY;
  if (!key) {
    throw new Error('AADHAAR_ENCRYPTION_KEY not set');
  }
  return Buffer.from(key, 'hex');
}

/**
 * Encrypts an Aadhaar number using AES-256-GCM.
 * Returns a base64 string containing IV (12 bytes) + authTag (16 bytes) + ciphertext.
 * Each call produces a different ciphertext due to random IV.
 */
export function encryptAadhaar(aadhaarNumber: string): string {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  const encrypted = Buffer.concat([
    cipher.update(aadhaarNumber, 'utf8'),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  // Concatenate: IV (12) + authTag (16) + ciphertext
  const combined = Buffer.concat([iv, authTag, encrypted]);
  return combined.toString('base64');
}

/**
 * Decrypts an encrypted Aadhaar string back to the original number.
 * Expects base64 input containing IV (12 bytes) + authTag (16 bytes) + ciphertext.
 */
export function decryptAadhaar(encryptedData: string): string {
  const key = getEncryptionKey();
  const combined = Buffer.from(encryptedData, 'base64');

  const iv = combined.subarray(0, IV_LENGTH);
  const authTag = combined.subarray(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH);
  const ciphertext = combined.subarray(IV_LENGTH + AUTH_TAG_LENGTH);

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]);

  return decrypted.toString('utf8');
}

/**
 * Masks an Aadhaar number, showing only the last 4 digits.
 * Example: "123456789012" -> "XXXX-XXXX-9012"
 */
export function maskAadhaar(aadhaarNumber: string): string {
  return `XXXX-XXXX-${aadhaarNumber.slice(-4)}`;
}
