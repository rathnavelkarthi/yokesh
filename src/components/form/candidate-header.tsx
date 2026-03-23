export function CandidateHeader() {
  return (
    <div className="flex flex-col items-center gap-2 pt-5 pb-3 animate-fade-up">
      {/* Compact avatar - 72px */}
      <div className="relative">
        <div className="absolute -inset-0.5 rounded-full bg-gradient-to-br from-[var(--gold-400)] via-[var(--gold-500)] to-[var(--navy-700)] opacity-70 blur-[2px]" />
        <div className="relative h-[72px] w-[72px] overflow-hidden rounded-full border-2 border-white shadow-lg">
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[var(--navy-900)] to-[var(--navy-800)] font-serif text-2xl tracking-wide text-[var(--gold-400)]">
            YV
          </div>
        </div>
      </div>

      {/* Tight name + subtitle */}
      <div className="text-center">
        <h1 className="font-serif text-[22px] leading-tight tracking-tight text-[var(--navy-900)]">
          Yokeshraj Venkatesan
        </h1>
        <p className="mt-0.5 text-[13px] font-medium text-[var(--muted-foreground)]">
          Your voice matters &middot; Register your support
        </p>
      </div>

      {/* Minimal divider */}
      <div className="flex items-center gap-2 w-full max-w-[140px] animate-fade-in delay-200">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent to-[var(--gold-400)]/60" />
        <div className="h-1 w-1 rounded-full bg-[var(--gold-500)]/60" />
        <div className="h-px flex-1 bg-gradient-to-l from-transparent to-[var(--gold-400)]/60" />
      </div>
    </div>
  );
}
