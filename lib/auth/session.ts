import { cookies } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';
import { prisma } from '@/lib/db';

const secret = new TextEncoder().encode(process.env.AUTH_SECRET || 'dev_secret_change_me');

export type SessionPayload = { userId: string; orgId: string; role: string; email: string };

export async function createSession(payload: SessionPayload) {
  return new SignJWT(payload).setProtectedHeader({ alg: 'HS256' }).setExpirationTime('7d').sign(secret);
}

export async function getSession(): Promise<SessionPayload | null> {
  const token = (await cookies()).get('session')?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload as SessionPayload;
  } catch {
    return null;
  }
}

export async function requireSession() {
  const session = await getSession();
  if (!session) throw new Error('Unauthorized');
  const membership = await prisma.membership.findFirst({ where: { userId: session.userId, orgId: session.orgId } });
  if (!membership) throw new Error('Unauthorized');
  return session;
}
