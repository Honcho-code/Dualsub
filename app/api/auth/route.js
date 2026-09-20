import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import User from '@/models/User';
import { signToken } from '@/lib/auth';

export async function POST(req) {
  await connectDB();
  const { action, name, email, password } = await req.json();

  // ── REGISTER ──────────────────────────────────────
  if (action === 'register') {
    if (!name || !email || !password)
      return NextResponse.json({ error: 'All fields are required.' }, { status: 400 });
    if (password.length < 6)
      return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 });
    const exists = await User.findOne({ email });
    if (exists)
      return NextResponse.json({ error: 'An account with that email already exists.' }, { status: 409 });
    const user = await User.create({ name, email, password });
    return NextResponse.json({
      token: signToken({ id: user._id, role: user.role }),
      user: { _id: user._id, name: user.name, email: user.email, role: user.role },
    }, { status: 201 });
  }

  // ── LOGIN ──────────────────────────────────────────
  if (action === 'login') {
    if (!email || !password)
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password)))
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    return NextResponse.json({
      token: signToken({ id: user._id, role: user.role }),
      user: { _id: user._id, name: user.name, email: user.email, role: user.role },
    });
  }

  return NextResponse.json({ error: 'Invalid action.' }, { status: 400 });
}
