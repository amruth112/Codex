import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { createSession } from '@/lib/auth/session';
import { cookies } from 'next/headers';

export default function LoginPage() {
  async function login(formData: FormData) {
    'use server';
    const email = String(formData.get('email') || '');
    const password = String(formData.get('password') || '');
    const user = await prisma.user.findUnique({ where: { email }, include: { memberships: true } });
    if (!user || !user.memberships[0] || !(await bcrypt.compare(password, user.passwordHash))) throw new Error('Invalid credentials');
    const token = await createSession({ userId: user.id, orgId: user.memberships[0].orgId, role: user.memberships[0].role, email: user.email });
    (await cookies()).set('session', token, { httpOnly: true, sameSite: 'lax', path: '/' });
    redirect('/dashboard');
  }
  return <form action={login} className='card space-y-3 max-w-md'><h1 className='font-semibold text-xl'>Sign in</h1><input name='email' type='email' className='w-full border p-2 rounded' required/><input name='password' type='password' className='w-full border p-2 rounded' required/><button className='px-3 py-2 rounded bg-slate-900 text-white'>Login</button></form>;
}
