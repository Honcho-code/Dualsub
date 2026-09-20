import Navbar from '@/components/layout/Navbar';

export default function AuthLayout({ children }) {
  return (
    <>
      <Navbar />
      <div className="min-h-screen flex items-center justify-center px-6 py-20 relative overflow-hidden">
        {/* Background blobs matching design */}
        <div className="auth-blob w-28 h-28 top-16 left-[10%] opacity-60" style={{ borderRadius: '40px', transform: 'rotate(-15deg)' }} />
        <div className="auth-blob w-20 h-20 top-24 right-[12%] opacity-50" style={{ borderRadius: '40px', transform: 'rotate(20deg)' }} />
        <div className="auth-blob w-16 h-16 bottom-32 left-[8%] opacity-40" style={{ borderRadius: '40px', transform: 'rotate(10deg)' }} />
        <div className="auth-blob w-24 h-24 bottom-20 right-[10%] opacity-45" style={{ borderRadius: '40px', transform: 'rotate(-20deg)' }} />
        {children}
      </div>
    </>
  );
}
