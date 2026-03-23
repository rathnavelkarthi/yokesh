'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { personalDetailsSchema, type PersonalDetailsInput } from '@/lib/validators/form-schemas';
import { AREAS } from '@/lib/constants/areas';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';

interface PersonalDetailsStepProps {
  defaultValues?: Partial<PersonalDetailsInput>;
  onNext: (data: PersonalDetailsInput) => void;
}

export function PersonalDetailsStep({ defaultValues, onNext }: PersonalDetailsStepProps) {
  const form = useForm<PersonalDetailsInput>({
    resolver: zodResolver(personalDetailsSchema),
    defaultValues: { phone: '', area: '', ...defaultValues },
    mode: 'onChange',
  });

  const phoneValue = form.watch('phone');
  const areaValue = form.watch('area');
  const isValid = phoneValue.length === 10 && /^[6-9]/.test(phoneValue) && areaValue.length > 0;

  return (
    <div className="animate-fade-up">
      <div className="mb-5">
        <h3 className="font-serif text-[20px] leading-tight text-[var(--navy-900)]">Personal Details</h3>
        <p className="mt-1 text-[13px] text-[var(--muted-foreground)]">
          Your mobile number and constituency.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onNext)} className="space-y-[18px]">
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[11px] font-bold tracking-wider uppercase text-[var(--navy-800)] mb-2 block">
                  Mobile Number
                </FormLabel>
                <FormControl>
                  {/* Unified phone field — single border wrapping both prefix and input */}
                  <div className="flex h-[52px] w-full overflow-hidden rounded-[14px] border-[1.5px] border-[var(--border)] bg-white transition-all focus-within:border-[var(--navy-600)] focus-within:ring-2 focus-within:ring-[var(--navy-900)]/8">
                    <span className="flex items-center border-r border-[var(--border)] bg-[var(--navy-50)]/60 px-4 text-[14px] font-semibold text-[var(--navy-700)] select-none">
                      +91
                    </span>
                    <input
                      id="phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      autoFocus
                      placeholder="9876543210"
                      className="flex-1 bg-transparent px-3.5 text-[16px] text-[var(--foreground)] outline-none placeholder:text-[var(--muted-foreground)]/60"
                      {...field}
                      onChange={(e) => {
                        const v = e.target.value.replace(/\D/g, '').slice(0, 10);
                        field.onChange(v);
                      }}
                    />
                  </div>
                </FormControl>
                <FormMessage />
                {phoneValue.length > 0 && phoneValue.length < 10 && (
                  <p className="text-[11px] text-[var(--muted-foreground)] mt-1">{10 - phoneValue.length} digits remaining</p>
                )}
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="area"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[11px] font-bold tracking-wider uppercase text-[var(--navy-800)] mb-2 block">
                  Your Constituency / Area
                </FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger id="area" className="w-full h-[52px] rounded-[14px] border-[1.5px] border-[var(--border)] bg-white text-[16px] px-4 transition-all focus:border-[var(--navy-600)] focus:ring-2 focus:ring-[var(--navy-900)]/8">
                      <SelectValue placeholder="Select your constituency" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {AREAS.map((a) => (
                      <SelectItem key={a.value} value={a.value}>
                        {a.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="pt-3">
            <Button
              id="next-step-1"
              type="submit"
              disabled={!isValid}
              className="w-full h-[54px] rounded-[14px] bg-[var(--navy-900)] text-white font-semibold text-[16px] shadow-md shadow-[var(--navy-900)]/15 transition-all hover:bg-[var(--navy-800)] hover:shadow-lg hover:shadow-[var(--navy-900)]/20 hover:translate-y-[-1px] active:translate-y-0 active:shadow-md disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:shadow-md"
            >
              Continue
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="ml-2 opacity-80">
                <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
