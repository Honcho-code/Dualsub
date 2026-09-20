import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Order from '@/models/Order';
import Platform from '@/models/Platform';
import { verifyPayment } from '@/lib/paystack';

const getDiscount = (m) => m >= 12 ? 15 : m >= 6 ? 10 : m >= 3 ? 5 : 0;

// GET /api/payment/verify?reference=xxx  — called by Paystack redirect
export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const reference = searchParams.get('reference');
  if (!reference)
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/browse?payment=failed`);

  await connectDB();
  const result = await verifyPayment(reference);

  if (result.data?.status !== 'success')
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/browse?payment=failed`);

  const { userId, platformId, durationMonths, platformDetails } = result.data.metadata;

  // Idempotency: don't create duplicate orders
  const existing = await Order.findOne({ paymentRef: reference });
  if (existing)
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/dashboard?payment=success`);

  const months   = parseInt(durationMonths);
  const platform = await Platform.findById(platformId);
  if (!platform)
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/browse?payment=failed`);

  const discount    = getDiscount(months);
  const base        = platform.pricePerUser * months;
  const totalAmount = Math.round(base * (1 - discount / 100));
  const expiresAt   = new Date();
  expiresAt.setMonth(expiresAt.getMonth() + months);

  let parsedDetails = {};
  try { parsedDetails = JSON.parse(platformDetails || '{}'); } catch {}

  await Order.create({
    user: userId, platform: platformId,
    durationMonths: months, expiresAt,
    pricePerMonth: platform.pricePerUser,
    totalAmount, discount,
    platformDetails: parsedDetails,
    paymentStatus: 'paid',
    paymentRef: reference,
    status: 'active',
  });

  return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/dashboard?payment=success`);
}

// POST /api/payment/verify — called from frontend to check status manually
export async function POST(req) {
  const { reference } = await req.json();
  if (!reference)
    return NextResponse.json({ error: 'Reference required.' }, { status: 400 });

  const result = await verifyPayment(reference);
  return NextResponse.json({
    success: result.data?.status === 'success',
    data: result.data,
  });
}
