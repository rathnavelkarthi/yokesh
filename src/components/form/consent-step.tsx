'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { consentSchema, type ConsentInput } from '@/lib/validators/form-schemas';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';

interface ConsentStepProps {
  onNext: (data: ConsentInput) => void;
  onBack: () => void;
}

export function ConsentStep({ onNext, onBack }: ConsentStepProps) {
  const form = useForm<ConsentInput>({
    resolver: zodResolver(consentSchema),
    defaultValues: { consent: false },
  });

  return (
    <div className="animate-fade-up">
      <div className="mb-5">
        <h3 className="font-serif text-[20px] leading-tight text-[var(--navy-900)]">Data Consent</h3>
        <p className="mt-1 text-[13px] text-[var(--muted-foreground)]">
          We take your privacy seriously. Please review and accept.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onNext)} className="space-y-5">
          {/* Consent notice card */}
          <div className="animate-fade-up delay-100 rounded-xl border border-[var(--border)] bg-gradient-to-b from-[var(--navy-50)] to-transparent p-5 text-sm leading-relaxed">
            <div className="flex items-center gap-2 mb-3">
              <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[var(--navy-900)]">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="text-[var(--gold-400)]">
                  <path d="M6 1v4m0 2v4M3 6h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </div>
              <span className="text-xs font-bold tracking-wider uppercase text-[var(--navy-800)]">
                Consent Notice &middot; DPDP Act 2023
              </span>
            </div>
            <p className="text-[var(--muted-foreground)]">
              By continuing, you agree that your personal data (mobile number, constituency, and Aadhaar
              details) will be collected and processed solely for verifying your support for this campaign.
              Your Aadhaar number will be stored encrypted and only the last 4 digits will be visible to
              campaign staff.
            </p>
            <div className="mt-3 pt-3 border-t border-[var(--border)]">
              <p className="text-[var(--muted-foreground)]">
                <span className="font-semibold text-[var(--foreground)]">உங்கள் தனிப்பட்ட தரவு</span>{' '}
                இந்த பிரச்சாரத்திற்கான ஆதரவை சரிபார்க்க மட்டுமே பயன்படுத்தப்படும்.
              </p>
            </div>
          </div>

          {/* Checkbox */}
          <FormField
            control={form.control}
            name="consent"
            render={({ field }) => (
              <FormItem className="flex items-start gap-3.5 rounded-xl border border-[var(--border)] p-4 transition-all hover:border-[var(--navy-600)]/30 animate-fade-up delay-200">
                <FormControl>
                  <Checkbox
                    id="consent"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    className="mt-0.5 min-h-[22px] min-w-[22px] rounded-md"
                  />
                </FormControl>
                <div className="space-y-1">
                  <FormLabel htmlFor="consent" className="cursor-pointer font-medium leading-snug text-[var(--foreground)]">
                    I agree to the collection and processing of my personal data as described above.
                  </FormLabel>
                  <FormMessage />
                </div>
              </FormItem>
            )}
          />

          <div className="flex gap-3 pt-2 animate-fade-up delay-300">
            <Button
              id="back-step-2"
              type="button"
              variant="outline"
              onClick={onBack}
              className="flex-1 h-[54px] rounded-[14px] border-[var(--border)] text-[var(--navy-800)] font-semibold hover:bg-[var(--navy-50)] transition-all"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="mr-1.5">
                <path d="M10 3l-5 5 5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Back
            </Button>
            <Button
              id="next-step-2"
              type="submit"
              className="flex-1 h-[54px] rounded-[14px] bg-gradient-to-r from-[var(--navy-900)] to-[var(--navy-800)] text-white font-semibold shadow-lg shadow-[var(--navy-900)]/20 transition-all hover:shadow-xl hover:translate-y-[-1px] active:translate-y-0"
            >
              Continue
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="ml-1.5">
                <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
