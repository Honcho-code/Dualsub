import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Order from '@/models/Order';
import Platform from '@/models/Platform';
import { getAuthUser, unauthorized } from '@/lib/auth';

const getDiscount = (m) => m >= 12 ? 15 : m >= 6 ? 10 : m >= 3 ? 5 : 0;

// POST /api/orders — create subscription (called after payment verified)
export async function POST(req) {
  const auth = getAuthUser(req);
  if (!auth) return unauthorized();
  await connectDB();

  const { platformId, durationMonths = 1, platformDetails, paymentRef } = await req.json();
  if (!platformId) return NextResponse.json({ error: 'platformId required.' }, { status: 400 });

  const months = Math.min(Math.max(parseInt(durationMonths), 1), 12);
  const platform = await Platform.findById(platformId);
  if (!platform || !platform.isActive)
    return NextResponse.json({ error: 'Platform not found.' }, { status: 404 });

  const existing = await Order.findOne({ user: auth.id, platform: platformId, status: 'active' });
  if (existing)
    return NextResponse.json({ error: 'You already have an active subscription for this platform.' }, { status: 409 });

  const occupied = await Order.countDocuments({ platform: platformId, status: 'active' });
  if (occupied >= platform.totalSlots)
    return NextResponse.json({ error: 'No slots available right now.' }, { status: 409 });

  const discount    = getDiscount(months);
  const base        = platform.pricePerUser * months;
  const totalAmount = Math.round(base * (1 - discount / 100));
  const expiresAt   = new Date();
  expiresAt.setMonth(expiresAt.getMonth() + months);

  const order = await Order.create({
    user: auth.id, platform: platformId,
    durationMonths: months, expiresAt,
    pricePerMonth: platform.pricePerUser,
    totalAmount, discount,
    platformDetails: platformDetails || {},
    paymentStatus: 'paid',
    paymentRef: paymentRef || `DS-${Date.now().toString(36).toUpperCase()}`,
    status: 'active',
  });

  await order.populate('platform', 'name slug color logo category');
  return NextResponse.json(order, { status: 201 });
}

// GET /api/orders — my orders
export async function GET(req) {
  const auth = getAuthUser(req);
  if (!auth) return unauthorized();
  await connectDB();

  const { searchParams } = new URL(req.url);
  const all = searchParams.get('all') === 'true' && auth.role === 'admin';
  const filter = all ? {} : { user: auth.id };

  const orders = await Order.find(filter)
    .populate('platform', 'name slug color logo category')
    .populate('user', 'name email')
    .sort({ createdAt: -1 });

  return NextResponse.json(orders);
}
