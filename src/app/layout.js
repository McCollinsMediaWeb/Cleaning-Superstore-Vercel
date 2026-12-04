import './globals.css';
import { CartProvider } from '@/context/CartContext';
import Header from '@/components/Header';
import TabBar from '@/components/TabBar';
import Meter from '@/components/Meter';
import Toast from '@/components/Toast';
import { site } from '@/lib/site';

export const metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: 'Cleaning Superstore UAE — Buy cleaning supplies online in Dubai',
    template: '%s — Cleaning Superstore',
  },
  description:
    'One stop shop for cleaning supplies. Over 3,000 products, factory direct, delivered across the UAE. Stores in Ajman and Abu Dhabi.',
  openGraph: {
    type: 'website',
    siteName: site.name,
    locale: 'en_AE',
  },
  robots: site.indexable ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#111111',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <CartProvider>
          <Header />
          <main className="wrap">{children}</main>
          <Meter />
          <TabBar />
          <Toast />
        </CartProvider>
      </body>
    </html>
  );
}
