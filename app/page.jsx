import connectDB from '@/lib/db';
import Platform from '@/models/Platform';
import Order from '@/models/Order';
import HomeClient from '@/components/ui/HomeClient';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export const revalidate = 60; // revalidate every 60s

export default async function HomePage() {
  let platforms = [];
  try {
    await connectDB();
    const raw = await Platform.find({ isActive: true }).sort({ popular: -1, name: 1 });
    platforms = await Promise.all(raw.map(async (p) => {
      const occupied = await Order.countDocuments({ platform: p._id, status: 'active' });
      return {
        ...JSON.parse(JSON.stringify(p.toObject())),
        occupiedSlots:  occupied,
        availableSlots: p.totalSlots - occupied,
        soldOut:        occupied >= p.totalSlots,
        savingsPercent: Math.round((1 - p.pricePerUser / p.retailPrice) * 100),
      };
    }));
  } catch (e) {
    console.error('HomePage fetch error:', e.message);
  }

  return (
    <>
      <Navbar />
      <HomeClient platforms={platforms} />
      <Footer />
    </>
  );
}
