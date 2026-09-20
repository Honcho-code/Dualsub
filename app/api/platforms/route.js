import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Platform from '@/models/Platform';
import Order from '@/models/Order';

export async function GET(req) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');
  const filter = { isActive: true };
  if (category) filter.category = category;

  const platforms = await Platform.find(filter).sort({ popular: -1, name: 1 });

  const result = await Promise.all(platforms.map(async (p) => {
    const occupied = await Order.countDocuments({ platform: p._id, status: 'active' });
    return {
      ...p.toObject(),
      occupiedSlots:  occupied,
      availableSlots: p.totalSlots - occupied,
      soldOut:        occupied >= p.totalSlots,
      savingsPercent: Math.round((1 - p.pricePerUser / p.retailPrice) * 100),
    };
  }));

  return NextResponse.json(result);
}
