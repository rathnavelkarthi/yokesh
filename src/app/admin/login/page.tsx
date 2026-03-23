'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginInput } from '@/lib/validators/admin-schemas';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function AdminLoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const form = useForm<LoginInput>({ resolver: zodResolver(loginSchema), defaultValues: { password: '' } });

  const onSubmit = async (data: LoginInput) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      if (res.ok) { toast.success('Welcome back'); router.push('/admin/dashboard'); }
      else { const err = await res.json(); toast.error(err.error || 'Invalid password'); }
    } catch { toast.error('Failed to log in.'); } finally { setIsLoading(false); }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-pattern">
      {/* Background gradient accent */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-[var(--navy-900)]/5 to-transparent rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-[420px] animate-scale-in">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8 animate-fade-up">
          <div className="relative mb-4">
            <div className="absolute -inset-1 rounded-full bg-gradient-to-br from-[var(--gold-400)] to-[var(--navy-700)] opacity-60 blur-sm" />
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[var(--navy-900)] to-[var(--navy-800)] shadow-xl">
              <span className="font-serif text-xl text-[var(--gold-400)]">YV</span>
            </div>
          </div>
          <h1 className="font-serif text-2xl text-[var(--navy-900)]">Campaign Admin</h1>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">Enter password to access the dashboard</p>
        </div>

        {/* Login card */}
        <div className="glass-card rounded-2xl p-8 animate-fade-up delay-200">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-bold tracking-wider uppercase text-[var(--navy-800)]">Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="Enter campaign password" className="h-12 rounded-xl text-base premium-input" {...field} autoFocus />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading} className="w-full h-12 rounded-xl bg-gradient-to-r from-[var(--navy-900)] to-[var(--navy-800)] text-white font-semibold shadow-lg shadow-[var(--navy-900)]/20 hover:shadow-xl hover:translate-y-[-1px] active:translate-y-0">
                {isLoading ? <><span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-r-transparent mr-2" />Verifying...</> : 'Login'}
              </Button>
            </form>
          </Form>
        </div>

        <p className="mt-6 text-center text-[9px] font-bold tracking-[0.25em] uppercase text-[var(--muted-foreground)]">Secured &amp; Encrypted</p>
      </div>
    </div>
  );
}
