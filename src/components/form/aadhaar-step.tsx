'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { aadhaarSchema, supportSchema, type AadhaarInput, type SupportInput } from '@/lib/validators/form-schemas';
import { toast } from 'sonner';

type SubStep = 'aadhaar' | 'otp' | 'support';

interface AadhaarStepProps {
  onBack: () => void;
  onSubmit: (data: { verifiedName: string; support: string; aadhaar: string }) => void;
  isSubmitting?: boolean;
}

export function AadhaarStep({ onBack, onSubmit, isSubmitting }: AadhaarStepProps) {
  const [subStep, setSubStep] = useState<SubStep>('aadhaar');
  const [referenceId, setReferenceId] = useState('');
  const [verifiedName, setVerifiedName] = useState('');
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const aadhaarForm = useForm<AadhaarInput>({ resolver: zodResolver(aadhaarSchema), defaultValues: { aadhaar: '' } });
  const supportForm = useForm<SupportInput>({ resolver: zodResolver(supportSchema) });

  const handleGenerateOtp = async (data: AadhaarInput) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/aadhaar/generate-otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ aadhaar: data.aadhaar }) });
      const json = await res.json();
      if (!res.ok) { toast.error(json.error || 'Failed to send OTP'); return; }
      setReferenceId(json.referenceId);
      setAadhaarNumber(data.aadhaar);
      setSubStep('otp');
      toast.success('OTP sent to your Aadhaar-linked mobile');
    } catch { toast.error('Network error.'); } finally { setIsLoading(false); }
  };

  const handleVerifyOtp = async () => {
    if (otp.length !== 6) { toast.error('Enter a 6-digit OTP'); return; }
    setIsLoading(true);
    try {
      const res = await fetch('/api/aadhaar/verify-otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ otp, referenceId }) });
      const json = await res.json();
      if (!res.ok) { toast.error(json.error || 'Verification failed'); return; }
      setVerifiedName(json.name);
      setSubStep('support');
      toast.success('Identity verified!');
    } catch { toast.error('Network error.'); } finally { setIsLoading(false); }
  };

  const handleSupportSubmit = (data: SupportInput) => {
    onSubmit({ verifiedName, support: data.support, aadhaar: aadhaarNumber });
  };

  if (subStep === 'aadhaar') {
    return (
      <div className="animate-fade-up space-y-5">
        <div>
          <h3 className="font-serif text-[20px] leading-tight text-[var(--navy-900)]">Aadhaar Verification</h3>
          <p className="mt-1 text-[13px] text-[var(--muted-foreground)]">Enter your 12-digit Aadhaar number. An OTP will be sent to your registered mobile.</p>
        </div>
        <form onSubmit={aadhaarForm.handleSubmit(handleGenerateOtp)} className="space-y-4">
          <div className="space-y-2 animate-fade-up delay-100">
            <Label className="text-[11px] font-bold tracking-wider uppercase text-[var(--navy-800)]">Aadhaar Number</Label>
            <Input type="text" inputMode="numeric" maxLength={12} placeholder="Enter 12-digit Aadhaar" className="h-[52px] rounded-[14px] text-base tracking-widest premium-input" {...aadhaarForm.register('aadhaar')} />
            {aadhaarForm.formState.errors.aadhaar && <p className="text-sm text-red-600">{aadhaarForm.formState.errors.aadhaar.message}</p>}
          </div>
          <div className="flex gap-3 pt-2 animate-fade-up delay-200">
            <Button type="button" variant="outline" onClick={onBack} disabled={isLoading} className="flex-1 h-[52px] rounded-[14px] border-[var(--border)] font-semibold hover:bg-[var(--navy-50)]">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="mr-1.5"><path d="M10 3l-5 5 5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>Back
            </Button>
            <Button type="submit" disabled={isLoading} className="flex-1 h-[52px] rounded-[14px] bg-gradient-to-r from-[var(--navy-900)] to-[var(--navy-800)] text-white font-semibold shadow-lg shadow-[var(--navy-900)]/20 hover:shadow-xl hover:translate-y-[-1px]">
              {isLoading ? <><span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-r-transparent mr-2" />Sending...</> : 'Send OTP'}
            </Button>
          </div>
        </form>
      </div>
    );
  }

  if (subStep === 'otp') {
    return (
      <div className="animate-fade-up space-y-5">
        <div>
          <h3 className="font-serif text-[20px] leading-tight text-[var(--navy-900)]">Enter OTP</h3>
          <p className="mt-1 text-[13px] text-[var(--muted-foreground)]">Enter the 6-digit OTP sent to your Aadhaar-linked mobile.</p>
        </div>
        <div className="space-y-4">
          <div className="space-y-2 animate-fade-up delay-100">
            <Label className="text-[11px] font-bold tracking-wider uppercase text-[var(--navy-800)]">OTP</Label>
            <Input type="text" inputMode="numeric" maxLength={6} placeholder="Enter 6-digit OTP" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} autoFocus className="h-[52px] rounded-[14px] text-base text-center tracking-[0.5em] font-semibold premium-input" />
          </div>
          <button type="button" className="text-sm font-medium text-[var(--navy-700)] hover:text-[var(--navy-900)] hover:underline transition-colors" onClick={() => { setOtp(''); setSubStep('aadhaar'); }}>Change Aadhaar or resend OTP</button>
          <div className="flex gap-3 pt-2 animate-fade-up delay-200">
            <Button type="button" variant="outline" onClick={() => { setOtp(''); setSubStep('aadhaar'); }} disabled={isLoading} className="flex-1 h-[52px] rounded-[14px] border-[var(--border)] font-semibold hover:bg-[var(--navy-50)]">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="mr-1.5"><path d="M10 3l-5 5 5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>Back
            </Button>
            <Button type="button" onClick={handleVerifyOtp} disabled={isLoading || otp.length !== 6} className="flex-1 h-[52px] rounded-[14px] bg-gradient-to-r from-[var(--navy-900)] to-[var(--navy-800)] text-white font-semibold shadow-lg shadow-[var(--navy-900)]/20 hover:shadow-xl hover:translate-y-[-1px]">
              {isLoading ? <><span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-r-transparent mr-2" />Verifying...</> : 'Verify OTP'}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-up space-y-5">
      {/* Verified badge */}
      <div className="rounded-xl border border-emerald-200 bg-gradient-to-b from-emerald-50 to-transparent p-4 animate-scale-in">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 shadow-md">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="text-white"><path d="M2.5 7L5.5 10L11.5 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
          <div>
            <p className="text-sm font-bold text-emerald-800">Identity Verified</p>
            <p className="text-sm text-emerald-700">Name: <strong>{verifiedName}</strong></p>
          </div>
        </div>
      </div>

      <form onSubmit={supportForm.handleSubmit(handleSupportSubmit)} className="space-y-4">
        <div className="space-y-3 animate-fade-up delay-100">
          <Label className="font-serif text-lg text-[var(--navy-900)]">Do you support Yokeshraj Venkatesan?</Label>
          <div className="grid gap-2.5">
            {(['Yes', 'No', 'Undecided'] as const).map((option, i) => {
              const selected = supportForm.watch('support') === option;
              const colors = { Yes: 'border-emerald-300 bg-emerald-50 text-emerald-800', No: 'border-red-200 bg-red-50 text-red-800', Undecided: 'border-amber-200 bg-amber-50 text-amber-800' };
              return (
                <label key={option} className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-4 transition-all duration-300 animate-fade-up ${selected ? colors[option] + ' shadow-md scale-[1.01]' : 'border-[var(--border)] hover:border-[var(--navy-600)]/30 hover:bg-[var(--navy-50)]'}`} style={{ animationDelay: `${(i + 1) * 100}ms` }}>
                  <input type="radio" value={option} {...supportForm.register('support')} className="sr-only" />
                  <div className={`flex h-5 w-5 items-center justify-center rounded-full border-2 transition-all ${selected ? 'border-current bg-current' : 'border-[var(--border)]'}`}>
                    {selected && <div className="h-2 w-2 rounded-full bg-white" />}
                  </div>
                  <span className="font-semibold text-base">{option}</span>
                </label>
              );
            })}
          </div>
          {supportForm.formState.errors.support && <p className="text-sm text-red-600">{supportForm.formState.errors.support.message}</p>}
        </div>

        <div className="pt-2 animate-fade-up delay-400">
          <Button type="submit" disabled={isSubmitting || !supportForm.watch('support')} className="w-full h-[54px] rounded-[14px] gold-shimmer text-white font-bold text-base shadow-xl transition-all hover:scale-[1.01] active:scale-100 disabled:opacity-50 disabled:hover:scale-100">
            {isSubmitting ? <><span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-white border-r-transparent mr-2" />Submitting...</> : <>Submit Support<svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="ml-2"><path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg></>}
          </Button>
        </div>
      </form>
    </div>
  );
}
