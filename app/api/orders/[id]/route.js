import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Order from '@/models/Order';
import { getAuthUser, unauthorized, forbidden } from '@/lib/auth';

export async function PATCH(req, { params }) {
  const auth = getAuthUser(req);
  if (!auth) return unauthorized();
  await connectDB();

  const order = await Order.findById(params.id);
  if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });

  const isOwner = order.user.toString() === auth.id;
  if (!isOwner && auth.role !== 'admin') return forbidden();
  if (order.status !== 'active')
    return NextResponse.json({ error: `Cannot cancel a ${order.status} subscription.` }, { status: 400 });

  order.status = 'cancelled';
  order.cancelledAt = new Date();
  await order.save();
  await order.populate('platform', 'name slug color logo');
  return NextResponse.json(order);
}
