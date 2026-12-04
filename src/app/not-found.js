import Link from 'next/link';
import SiteFooter from '@/components/SiteFooter';

export default function NotFound() {
  return (
    <>
      <h1 className="page-h" style={{ marginTop: 40 }}>Page not found</h1>
      <p className="page-sub">That link has moved or never existed.</p>
      <div style={{ display: 'grid', gap: 10, maxWidth: 360, marginTop: 20 }}>
        <Link className="btn dark" href="/">Back to the shop</Link>
        <Link className="btn ghost" href="/search">Search the range</Link>
      </div>
      <SiteFooter />
    </>
  );
}
