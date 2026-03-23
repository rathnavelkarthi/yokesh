interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
  labels?: string[];
}

export function StepIndicator({ currentStep, totalSteps, labels }: StepIndicatorProps) {
  return (
    <div className="flex items-center justify-center gap-0 py-1">
      {Array.from({ length: totalSteps }, (_, i) => {
        const step = i + 1;
        const isCompleted = step < currentStep;
        const isActive = step === currentStep;
        return (
          <div key={step} className="flex items-center">
            <div className="flex flex-col items-center gap-1">
              <div
                className={[
                  'flex items-center justify-center rounded-full font-semibold transition-all duration-300',
                  isActive
                    ? 'h-9 w-9 bg-[var(--navy-900)] text-white text-sm shadow-md ring-2 ring-[var(--navy-900)]/15 ring-offset-2 ring-offset-[var(--background)]'
                    : '',
                  isCompleted
                    ? 'h-7 w-7 bg-[var(--navy-900)] text-[var(--gold-400)] text-xs'
                    : '',
                  !isCompleted && !isActive
                    ? 'h-7 w-7 border-[1.5px] border-[var(--border)] text-[var(--muted-foreground)] text-xs bg-white'
                    : '',
                ].join(' ')}
              >
                {isCompleted ? (
                  <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
                    <path d="M2.5 7L5.5 10L11.5 4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                ) : (
                  step
                )}
              </div>
              {labels?.[i] && (
                <span
                  className={[
                    'text-[10px] leading-none transition-colors',
                    isActive ? 'font-bold text-[var(--navy-900)]' : '',
                    isCompleted ? 'font-semibold text-[var(--navy-700)]' : '',
                    !isCompleted && !isActive ? 'font-medium text-[var(--muted-foreground)]' : '',
                  ].join(' ')}
                >
                  {labels[i]}
                </span>
              )}
            </div>

            {step < totalSteps && (
              <div className="relative h-[2px] w-8 mx-1.5 mt-[-14px]">
                <div className="absolute inset-0 rounded-full bg-[var(--border)]" />
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-[var(--navy-900)] transition-all duration-500 ease-out"
                  style={{ width: isCompleted ? '100%' : '0%' }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
