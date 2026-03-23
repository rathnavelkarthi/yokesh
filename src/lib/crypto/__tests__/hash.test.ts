import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { hashAadhaar } from '../hash';

const originalPepper = process.env.AADHAAR_HASH_PEPPER;

beforeAll(() => {
  process.env.AADHAAR_HASH_PEPPER = 'test-pepper-value';
});

afterAll(() => {
  if (originalPepper !== undefined) {
    process.env.AADHAAR_HASH_PEPPER = originalPepper;
  }
});

describe('hashAadhaar', () => {
  it('returns a 64-character hex string', () => {
    const hash = hashAadhaar('123456789012');
    expect(hash).toHaveLength(64);
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
  });

  it('is deterministic (same input = same hash)', () => {
    const a = hashAadhaar('123456789012');
    const b = hashAadhaar('123456789012');
    expect(a).toBe(b);
  });

  it('produces different hashes for different inputs', () => {
    const a = hashAadhaar('123456789012');
    const b = hashAadhaar('999988887777');
    expect(a).not.toBe(b);
  });

  it('throws if AADHAAR_HASH_PEPPER is not set', () => {
    const saved = process.env.AADHAAR_HASH_PEPPER;
    delete process.env.AADHAAR_HASH_PEPPER;
    expect(() => hashAadhaar('123456789012')).toThrow('AADHAAR_HASH_PEPPER not set');
    process.env.AADHAAR_HASH_PEPPER = saved;
  });
});
