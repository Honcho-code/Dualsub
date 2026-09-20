import { notFound } from 'next/navigation';
import connectDB from '@/lib/db';
import Platform from '@/models/Platform';
import Order from '@/models/Order';
import PlatformClient from '@/components/ui/PlatformClient';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export async function generateMetadata({ params }) {
  try {
    await connectDB();
    const p = await Platform.findOne({ slug: params.slug });
    if (!p) return { title: 'Not Found — Dual Sub' };
    return { title: `${p.name} — Dual Sub`, description: p.description };
  } catch { return { title: 'Dual Sub' }; }
}

export default async function PlatformPage({ params }) {
  await connectDB();
  const platform = await Platform.findOne({ slug: params.slug, isActive: true });
  if (!platform) notFound();

  const occupied = await Order.countDocuments({ platform: platform._id, status: 'active' });
  const data = {
    ...JSON.parse(JSON.stringify(platform.toObject())),
    occupiedSlots:  occupied,
    availableSlots: platform.totalSlots - occupied,
    soldOut:        occupied >= platform.totalSlots,
    savingsPercent: Math.round((1 - platform.pricePerUser / platform.retailPrice) * 100),
  };

  return (
    <>
      <Navbar />
      <PlatformClient platform={data} />
      <Footer />
    </>
  );
}
