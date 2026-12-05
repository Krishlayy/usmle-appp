import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { authRateLimiter } from '@/lib/redis';
import { headers } from 'next/headers';

const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export async function POST(req: Request) {
  try {
    // Basic IP-based rate limiting
    const ip = (await headers()).get('x-forwarded-for') || 'anonymous';
    try {
      const { success } = await authRateLimiter.limit(ip);
      if (!success) {
        return NextResponse.json(
          { message: 'Too many signup attempts. Please try again later.' },
          { status: 429 }
        );
      }
    } catch (e) {
      console.warn('Rate limiter unreachable, bypassing', e);
    }

    const body = await req.json();
    const { name, email: rawEmail, password } = signupSchema.parse(body);
    const email = rawEmail.toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: 'User with this email already exists' },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // No mail service is wired up yet, so a verification link could never be delivered.
    // Accounts are therefore active on creation; add a verification step when a mailer exists.
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        emailVerified: new Date(),
      },
    });

    return NextResponse.json({ message: 'Account created.', userId: user.id }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      const zodError = error as z.ZodError<unknown>;
      return NextResponse.json({ message: zodError.issues[0].message }, { status: 400 });
    }
    console.error('Signup error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
