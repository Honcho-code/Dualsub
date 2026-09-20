import connectDB from '@/lib/db';
import Platform from '@/models/Platform';
import Order from '@/models/Order';
import BrowseClient from '@/components/ui/BrowseClient';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export const metadata = { title: 'Browse Plans — Dual Sub' };
export const revalidate = 30;

export default async function BrowsePage({ searchParams }) {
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
  } catch (e) { console.error(e.message); }

  const isNewUser = searchParams?.new === 'true';

  return (
    <>
      <Navbar />
      <BrowseClient platforms={platforms} isNewUser={isNewUser} />
      <Footer />
    </>
  );
}
