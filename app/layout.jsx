import './globals.css';
import Providers from '@/components/layout/Providers';

export const metadata = {
  title: 'Dual Sub — Premium Streaming at Discounted Prices',
  description: 'Get Netflix, Spotify, YouTube Premium and more — shared family plans at a fraction of the price.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-dark text-white min-h-screen">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
