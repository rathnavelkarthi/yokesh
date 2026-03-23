import { NextResponse } from 'next/server';
import { aadhaarSchema } from '@/lib/validators/form-schemas';
import { generateOtp } from '@/lib/aadhaar/sandbox-client';
import { checkRateLimit } from '@/lib/rate-limit';

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for') ?? 'unknown';

  // Rate limit: 5 OTP requests per IP per minute
  const { allowed, retryAfterMs } = checkRateLimit(`otp:${ip}`, 5, 60 * 1000);
  if (!allowed) {
    return NextResponse.json(
      { error: `Too many requests. Try again in ${Math.ceil(retryAfterMs / 1000)} seconds.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const parsed = aadhaarSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0]?.message || 'Invalid Aadhaar number' },
      { status: 400 }
    );
  }

  try {
    const result = await generateOtp(parsed.data.aadhaar);
    return NextResponse.json({
      referenceId: String(result.data.reference_id),
      message: result.data.message,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate OTP';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
