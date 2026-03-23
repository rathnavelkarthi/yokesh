'use client';

import { Button } from '@/components/ui/button';

interface PlaceholderStepProps {
  onBack: () => void;
  onSubmit: () => void;
  isSubmitting?: boolean;
}

export function PlaceholderStep({ onBack, onSubmit, isSubmitting }: PlaceholderStepProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-dashed bg-muted/30 p-6 text-center">
        <p className="text-sm font-medium text-muted-foreground">Aadhaar Verification</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Aadhaar OTP verification will be added in Phase 2.
          <br />
          Click &quot;Submit&quot; to record your support now.
        </p>
      </div>

      <div className="flex gap-3">
        <Button
          id="back-step-3"
          type="button"
          variant="outline"
          onClick={onBack}
          className="flex-1 min-h-[44px]"
          disabled={isSubmitting}
        >
          ← Back
        </Button>
        <Button
          id="submit-form"
          type="button"
          onClick={onSubmit}
          disabled={isSubmitting}
          className="flex-1 bg-blue-900 hover:bg-blue-800 text-white min-h-[44px]"
        >
          {isSubmitting ? 'Submitting…' : 'Submit Support ✓'}
        </Button>
      </div>
    </div>
  );
}
