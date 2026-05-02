import { signToken } from '@/lib/auth';

export async function POST(request) {
  try {
    const { password } = await request.json();

    if (!password) {
      return Response.json({ error: 'Password is required' }, { status: 400 });
    }

    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword) {
      return Response.json({ error: 'Admin not configured' }, { status: 500 });
    }

    if (password !== adminPassword) {
      return Response.json({ error: 'Invalid password' }, { status: 401 });
    }

    const token = signToken({ role: 'admin', user: 'admin' }, '8h');

    return Response.json({ success: true, token });
  } catch (error) {
    console.error('Admin login error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}