import { describe, it, expect, beforeAll } from 'vitest';
import { encryptAadhaar, decryptAadhaar, maskAadhaar } from '../encrypt';

beforeAll(() => {
  // Set test encryption key (32 bytes hex = 64 hex chars)
  process.env.AADHAAR_ENCRYPTION_KEY = 'a'.repeat(64);
});

describe('encryptAadhaar', () => {
  it('returns a non-empty base64 string', () => {
    const result = encryptAadhaar('123456789012');
    expect(result).toBeTruthy();
    expect(() => Buffer.from(result, 'base64')).not.toThrow();
  });

  it('produces different ciphertexts for same input (unique IVs)', () => {
    const a = encryptAadhaar('123456789012');
    const b = encryptAadhaar('123456789012');
    expect(a).not.toBe(b);
  });
});

describe('decryptAadhaar', () => {
  it('roundtrips correctly', () => {
    const encrypted = encryptAadhaar('123456789012');
    const decrypted = decryptAadhaar(encrypted);
    expect(decrypted).toBe('123456789012');
  });

  it('roundtrips a different Aadhaar number', () => {
    const encrypted = encryptAadhaar('999988887777');
    const decrypted = decryptAadhaar(encrypted);
    expect(decrypted).toBe('999988887777');
  });
});

describe('maskAadhaar', () => {
  it('masks all but last 4 digits', () => {
    expect(maskAadhaar('123456789012')).toBe('XXXX-XXXX-9012');
  });

  it('masks a different number', () => {
    expect(maskAadhaar('999988887777')).toBe('XXXX-XXXX-7777');
  });
});
