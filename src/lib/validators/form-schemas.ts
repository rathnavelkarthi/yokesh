import { z } from 'zod';

export const personalDetailsSchema = z.object({
  phone: z
    .string()
    .min(10, 'Phone number must be 10 digits')
    .max(10, 'Phone number must be 10 digits')
    .regex(/^[6-9]\d{9}$/, 'Enter a valid Indian mobile number'),
  area: z
    .string()
    .min(1, 'Please select your area'),
});

export const consentSchema = z.object({
  consent: z
    .boolean()
    .refine(val => val === true, 'You must provide consent to continue'),
});

export const aadhaarSchema = z.object({
  aadhaar: z
    .string()
    .length(12, 'Aadhaar number must be 12 digits')
    .regex(/^\d{12}$/, 'Enter a valid 12-digit Aadhaar number'),
});

export const otpSchema = z.object({
  otp: z
    .string()
    .length(6, 'OTP must be 6 digits')
    .regex(/^\d{6}$/, 'Enter a valid 6-digit OTP'),
  referenceId: z.string().min(1),
});

export const supportSchema = z.object({
  support: z.enum(['Yes', 'No', 'Undecided'], {
    required_error: 'Please select your response',
  }),
});

export type PersonalDetailsInput = z.infer<typeof personalDetailsSchema>;
export type ConsentInput = z.infer<typeof consentSchema>;
export type AadhaarInput = z.infer<typeof aadhaarSchema>;
export type OtpInput = z.infer<typeof otpSchema>;
export type SupportInput = z.infer<typeof supportSchema>;
