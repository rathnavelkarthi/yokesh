'use client';

import { useState } from 'react';

import { CandidateHeader } from '@/components/form/candidate-header';
import { StepIndicator } from '@/components/form/step-indicator';
import { PersonalDetailsStep } from '@/components/form/personal-details-step';
import { ConsentStep } from '@/components/form/consent-step';
import { VoterIdStep } from '@/components/form/voter-id-step';
import { AadhaarStep } from '@/components/form/aadhaar-step';
import { toast } from 'sonner';
import type { PersonalDetailsInput, ConsentInput } from '@/lib/validators/form-schemas';

export default function PublicFormPage() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    phone: '',
    area: '',
    consent: false,
    voterIdNumber: '',
    voterIdName: '',
    voterIdPhoto: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handlePersonalNext = (data: PersonalDetailsInput) => {
    setFormData((prev) => ({ ...prev, ...data }));
    setStep(2);
  };

  const handleConsentNext = (data: ConsentInput) => {
    setFormData((prev) => ({ ...prev, ...data }));
    setStep(3);
  };

  const handleVoterIdNext = (data: { voterIdNumber: string; voterIdName: string; voterIdPhoto: string }) => {
    setFormData((prev) => ({ ...prev, ...data }));
    setStep(4);
  };

  const handleFinalSubmit = async (data: { verifiedName: string; support: string; aadhaar: string }) => {
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: formData.phone,
          area: formData.area,
          aadhaar: data.aadhaar,
          support: data.support,
          verifiedName: data.verifiedName,
          voterIdNumber: formData.voterIdNumber || undefined,
          voterIdName: formData.voterIdName || undefined,
          voterIdPhoto: formData.voterIdPhoto || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) { toast.error(json.error || 'Submission failed.'); return; }
      setIsSuccess(true);
      toast.success('Support recorded successfully!');
    } catch { toast.error('Network error.'); } finally { setIsSubmitting(false); }
  };

  if (isSuccess) {
    return (
      <div className="flex min-h-[80vh] flex-col items-center justify-center text-center p-6">
        <div className="animate-scale-in">
          <div className="relative mx-auto mb-5">
            <div className="absolute inset-0 rounded-full bg-emerald-400 opacity-20 blur-xl" />
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[var(--navy-900)] shadow-xl">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" className="text-[var(--gold-400)]">
                <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          </div>
          <h2 className="font-serif text-[26px] text-[var(--navy-900)] animate-fade-up delay-200">Thank You!</h2>
          <p className="mt-2 max-w-[280px] mx-auto text-[14px] text-[var(--muted-foreground)] leading-relaxed animate-fade-up delay-300">
            Your verified support for Yokeshraj Venkatesan has been recorded.
          </p>
          <p className="mt-4 text-[11px] font-semibold tracking-widest uppercase text-[var(--gold-500)] animate-fade-up delay-400">
            Together for a better tomorrow
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[480px] px-4 pb-16 sm:px-5">
      {/* Logo + Name + Subtitle — compact */}
      <CandidateHeader />

      {/* Stepper — tight gap from header */}
      <div className="mb-4">
        <StepIndicator
          currentStep={step}
          totalSteps={4}
          labels={['Details', 'Consent', 'Voter ID', 'Verify']}
        />
      </div>

      {/* Form card */}
      <div className="glass-card rounded-[20px] p-6 animate-scale-in" key={step}>
        {step === 1 && (
          <PersonalDetailsStep
            defaultValues={{ phone: formData.phone, area: formData.area }}
            onNext={handlePersonalNext}
          />
        )}
        {step === 2 && (
          <ConsentStep
            onNext={handleConsentNext}
            onBack={() => setStep(1)}
          />
        )}
        {step === 3 && (
          <VoterIdStep
            onNext={handleVoterIdNext}
            onBack={() => setStep(2)}
          />
        )}
        {step === 4 && (
          <AadhaarStep
            onBack={() => setStep(3)}
            onSubmit={handleFinalSubmit}
            isSubmitting={isSubmitting}
          />
        )}
      </div>

      {/* Trust note — minimal */}
      <div className="mt-6 flex items-center justify-center gap-1.5 animate-fade-in delay-300">
        <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        <span className="text-[10px] font-medium tracking-wider text-[var(--muted-foreground)]">
          Secured &amp; Encrypted
        </span>
      </div>
    </div>
  );
}
