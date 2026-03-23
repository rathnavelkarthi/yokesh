import { NextResponse } from 'next/server';
import { verifyPassword } from '@/lib/auth/password';
import { getSession } from '@/lib/auth/session';
import { loginSchema } from '@/lib/validators/admin-schemas';

const loginAttempts = new Map<string, { count: number; resetAt: number }>();

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for') ?? 'unknown';
  const now = Date.now();

  const attempts = loginAttempts.get(ip);
  if (attempts && attempts.count >= 5 && now < attempts.resetAt) {
    return NextResponse.json(
      { error: 'Too many attempts. Try again in 5 minutes.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }

  const isValid = await verifyPassword(parsed.data.password);

  if (!isValid) {
    const current = loginAttempts.get(ip) ?? { count: 0, resetAt: 0 };
    loginAttempts.set(ip, {
      count: current.count + 1,
      resetAt: now + 5 * 60 * 1000,
    });
    return NextResponse.json({ error: 'Incorrect password.' }, { status: 401 });
  }

  loginAttempts.delete(ip);
  const session = await getSession();
  session.isLoggedIn = true;
  await session.save();

  return NextResponse.json({ success: true });
}
