import { getSession } from "@/lib/auth/session";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      {/* Sidebar */}
      <aside className="hidden w-72 flex-col border-r border-[var(--border)] bg-white md:flex">
        <div className="flex h-16 items-center gap-3 border-b border-[var(--border)] px-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--navy-900)] to-[var(--navy-800)]">
            <span className="font-serif text-xs text-[var(--gold-400)]">YV</span>
          </div>
          <Link href="/admin/dashboard" className="font-serif text-lg text-[var(--navy-900)]">
            Yoki Admin
          </Link>
        </div>
        <nav className="flex-1 p-4">
          <Link href="/admin/dashboard" className="flex items-center gap-3 rounded-xl bg-[var(--navy-50)] px-4 py-2.5 text-sm font-semibold text-[var(--navy-900)] transition-colors">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/><rect x="9" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/><rect x="1" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/><rect x="9" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/></svg>
            Dashboard
          </Link>
        </nav>
        <div className="border-t border-[var(--border)] p-4">
          <form action="/api/admin/logout" method="POST">
            <Button variant="ghost" className="w-full justify-start gap-2 text-red-600 hover:bg-red-50 hover:text-red-700 rounded-xl" type="submit">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M6 14H3.33A1.33 1.33 0 012 12.67V3.33A1.33 1.33 0 013.33 2H6M10.67 11.33L14 8l-3.33-3.33M14 8H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              Logout
            </Button>
          </form>
        </div>
      </aside>

      {/* Main */}
      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-[var(--border)] bg-white px-6 md:px-8">
          <div className="md:hidden flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-[var(--navy-900)] to-[var(--navy-800)]">
              <span className="font-serif text-[10px] text-[var(--gold-400)]">YV</span>
            </div>
            <span className="font-serif text-base text-[var(--navy-900)]">Yoki Admin</span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-xs font-medium text-[var(--muted-foreground)]">Campaign Staff</span>
          </div>
        </header>
        <main className="p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}
