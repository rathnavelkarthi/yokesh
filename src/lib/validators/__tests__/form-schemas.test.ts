import { describe, it, expect } from 'vitest';
import { personalDetailsSchema, consentSchema } from '../form-schemas';

describe('personalDetailsSchema', () => {
  it('accepts valid Indian mobile number and area', () => {
    const result = personalDetailsSchema.safeParse({
      phone: '9876543210',
      area: 'Chennai North',
    });
    expect(result.success).toBe(true);
  });

  it('accepts phone starting with 6', () => {
    expect(personalDetailsSchema.safeParse({ phone: '6123456789', area: 'Salem' }).success).toBe(true);
  });

  it('accepts phone starting with 7', () => {
    expect(personalDetailsSchema.safeParse({ phone: '7123456789', area: 'Salem' }).success).toBe(true);
  });

  it('accepts phone starting with 8', () => {
    expect(personalDetailsSchema.safeParse({ phone: '8123456789', area: 'Salem' }).success).toBe(true);
  });

  it('rejects phone starting with 1-5', () => {
    expect(personalDetailsSchema.safeParse({ phone: '1234567890', area: 'Salem' }).success).toBe(false);
    expect(personalDetailsSchema.safeParse({ phone: '5234567890', area: 'Salem' }).success).toBe(false);
  });

  it('rejects phone shorter than 10 digits', () => {
    expect(personalDetailsSchema.safeParse({ phone: '987654', area: 'Salem' }).success).toBe(false);
  });

  it('rejects phone longer than 10 digits', () => {
    expect(personalDetailsSchema.safeParse({ phone: '98765432100', area: 'Salem' }).success).toBe(false);
  });

  it('rejects empty area', () => {
    expect(personalDetailsSchema.safeParse({ phone: '9876543210', area: '' }).success).toBe(false);
  });
});

describe('consentSchema', () => {
  it('accepts consent: true', () => {
    expect(consentSchema.safeParse({ consent: true }).success).toBe(true);
  });

  it('rejects consent: false', () => {
    expect(consentSchema.safeParse({ consent: false }).success).toBe(false);
  });

  it('rejects consent: undefined', () => {
    expect(consentSchema.safeParse({}).success).toBe(false);
  });
});
