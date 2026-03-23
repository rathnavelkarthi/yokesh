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

export type PersonalDetailsInput = z.infer<typeof personalDetailsSchema>;
export type ConsentInput = z.infer<typeof consentSchema>;
