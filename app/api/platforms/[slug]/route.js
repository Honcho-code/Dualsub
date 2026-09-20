import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Platform from '@/models/Platform';
import Order from '@/models/Order';

export async function GET(req, { params }) {
  await connectDB();
  const platform = await Platform.findOne({ slug: params.slug, isActive: true });
  if (!platform) return NextResponse.json({ error: 'Platform not found.' }, { status: 404 });

  const occupied = await Order.countDocuments({ platform: platform._id, status: 'active' });
  return NextResponse.json({
    ...platform.toObject(),
    occupiedSlots:  occupied,
    availableSlots: platform.totalSlots - occupied,
    soldOut:        occupied >= platform.totalSlots,
    savingsPercent: Math.round((1 - platform.pricePerUser / platform.retailPrice) * 100),
  });
}
