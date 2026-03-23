import { NextResponse } from 'next/server';
import { otpSchema } from '@/lib/validators/form-schemas';
import { verifyOtp } from '@/lib/aadhaar/sandbox-client';
import { checkRateLimit } from '@/lib/rate-limit';

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for') ?? 'unknown';

  // Rate limit: 10 verify attempts per IP per minute
  const { allowed, retryAfterMs } = checkRateLimit(`verify:${ip}`, 10, 60 * 1000);
  if (!allowed) {
    return NextResponse.json(
      { error: `Too many attempts. Try again in ${Math.ceil(retryAfterMs / 1000)} seconds.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const parsed = otpSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0]?.message || 'Invalid OTP' },
      { status: 400 }
    );
  }

  try {
    const result = await verifyOtp(parsed.data.referenceId, parsed.data.otp);
    return NextResponse.json({
      name: result.data.name,
      verified: true,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'OTP verification failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
