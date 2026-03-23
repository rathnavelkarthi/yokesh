import { getSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";

export default async function AdminDashboardPage() {
  const session = await getSession();
  if (!session.isLoggedIn) redirect("/admin/login");

  const stats = [
    { label: 'Total Responses', value: '1,234', icon: '📊', gradient: 'from-[var(--navy-900)] to-[var(--navy-700)]', text: 'text-white' },
    { label: 'Verified Supporters', value: '856', icon: '✓', gradient: 'from-emerald-600 to-emerald-500', text: 'text-white' },
    { label: 'Pending Verification', value: '378', icon: '⏳', gradient: 'from-amber-500 to-amber-400', text: 'text-white' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl text-[var(--navy-900)]">Dashboard</h1>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">Campaign response overview</p>
        </div>
        <Button variant="outline" className="h-10 rounded-xl border-[var(--border)] font-semibold hover:bg-[var(--navy-50)] gap-2">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M14 10v3.33A1.33 1.33 0 0112.67 14.67H3.33A1.33 1.33 0 012 13.33V10M5.33 6.67L8 4l2.67 2.67M8 4v8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Export CSV
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-5 md:grid-cols-3">
        {stats.map((stat, i) => (
          <div key={stat.label} className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${stat.gradient} p-6 shadow-lg ${stat.text}`}>
            <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-white/10 -translate-y-8 translate-x-8" />
            <div className="absolute bottom-0 left-0 w-20 h-20 rounded-full bg-white/5 translate-y-6 -translate-x-6" />
            <div className="relative">
              <p className="text-sm font-medium opacity-80">{stat.label}</p>
              <p className="mt-2 font-serif text-4xl font-bold">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Data table placeholder */}
      <div className="glass-card rounded-2xl p-16 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--navy-50)]">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-[var(--navy-700)]"><rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5"/><path d="M3 9h18M9 3v18" stroke="currentColor" strokeWidth="1.5"/></svg>
        </div>
        <p className="font-serif text-lg text-[var(--navy-900)]">Response Data Table</p>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">Will be available in Phase 3 with sorting, filtering, and search.</p>
      </div>
    </div>
  );
}
