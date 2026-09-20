import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-white/5 px-6 py-8">
      <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 no-underline">
          <div className="w-7 h-7 bg-yellow rounded-lg flex items-center justify-center font-black text-white text-sm">D</div>
          <span className="font-black text-base tracking-wide text-white">UAL SUB</span>
        </Link>
        <div className="flex items-center gap-6 flex-wrap">
          <Link href="/" className="text-xs text-white/40 hover:text-white transition-colors">Terms & condition</Link>
          <Link href="/" className="text-xs text-white/40 hover:text-white transition-colors">Privacy</Link>
          <span className="text-xs text-white/25">© 2024 Dualsub Nigeria. All rights reserved</span>
        </div>
      </div>
    </footer>
  );
}
