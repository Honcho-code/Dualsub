import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import User from '@/models/User';
import { getAuthUser, unauthorized } from '@/lib/auth';

export async function GET(req) {
  const auth = getAuthUser(req);
  if (!auth) return unauthorized();
  await connectDB();
  const user = await User.findById(auth.id);
  if (!user) return unauthorized('User not found.');
  return NextResponse.json({ _id: user._id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt });
}
