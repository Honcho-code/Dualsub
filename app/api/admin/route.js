import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Platform from '@/models/Platform';
import Order from '@/models/Order';
import User from '@/models/User';
import { getAuthUser, unauthorized, forbidden } from '@/lib/auth';

export async function GET(req) {
  const auth = getAuthUser(req);
  if (!auth) return unauthorized();
  if (auth.role !== 'admin') return forbidden();
  await connectDB();

  const [totalUsers, totalOrders, activeOrders, platforms] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Order.countDocuments(),
    Order.countDocuments({ status: 'active' }),
    Platform.find({ isActive: true }),
  ]);

  const revenueAgg = await Order.aggregate([
    { $match: { status: 'active', paymentStatus: 'paid' } },
    { $group: { _id: null, total: { $sum: '$totalAmount' } } },
  ]);
  const totalRevenue = revenueAgg[0]?.total || 0;

  const platformStats = await Promise.all(platforms.map(async (p) => {
    const occupied = await Order.countDocuments({ platform: p._id, status: 'active' });
    const revAgg   = await Order.aggregate([
      { $match: { platform: p._id, status: 'active' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);
    return {
      _id: p._id, name: p.name, slug: p.slug, color: p.color,
      totalSlots: p.totalSlots, occupiedSlots: occupied,
      availableSlots: p.totalSlots - occupied,
      utilization: Math.round((occupied / p.totalSlots) * 100),
      revenue: revAgg[0]?.total || 0,
    };
  }));

  const allUsers = await User.find().sort({ createdAt: -1 });
  const usersWithSubs = await Promise.all(allUsers.map(async u => ({
    ...u.toObject(),
    activeSubscriptions: await Order.countDocuments({ user: u._id, status: 'active' }),
  })));

  const recentOrders = await Order.find()
    .populate('user', 'name email')
    .populate('platform', 'name slug color')
    .sort({ createdAt: -1 }).limit(20);

  return NextResponse.json({ totalUsers, totalOrders, activeOrders, totalRevenue, platformStats, users: usersWithSubs, recentOrders });
}
