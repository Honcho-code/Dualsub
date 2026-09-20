import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Platform from '@/models/Platform';
import { getAuthUser, unauthorized } from '@/lib/auth';
import { initializePayment } from '@/lib/paystack';

const getDiscount = (m) => m >= 12 ? 15 : m >= 6 ? 10 : m >= 3 ? 5 : 0;

export async function POST(req) {
  const auth = getAuthUser(req);
  if (!auth) return unauthorized();
  await connectDB();

  const { platformId, durationMonths, platformDetails, userEmail } = await req.json();
  if (!platformId || !durationMonths || !userEmail)
    return NextResponse.json({ error: 'platformId, durationMonths, and userEmail are required.' }, { status: 400 });

  const months   = Math.min(Math.max(parseInt(durationMonths), 1), 12);
  const platform = await Platform.findById(platformId);
  if (!platform) return NextResponse.json({ error: 'Platform not found.' }, { status: 404 });

  const discount    = getDiscount(months);
  const base        = platform.pricePerUser * months;
  const totalAmount = Math.round(base * (1 - discount / 100));

  const callbackUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/payment/verify`;

  const result = await initializePayment({
    email: userEmail,
    amount: totalAmount,
    callback_url: callbackUrl,
    metadata: {
      userId:          auth.id,
      platformId:      platformId,
      durationMonths:  months,
      platformDetails: JSON.stringify(platformDetails || {}),
    },
  });

  if (!result.status)
    return NextResponse.json({ error: 'Payment initialization failed.' }, { status: 500 });

  return NextResponse.json({
    authorizationUrl: result.data.authorization_url,
    accessCode:       result.data.access_code,
    reference:        result.data.reference,
  });
}
