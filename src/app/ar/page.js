import Link from 'next/link';
import SiteFooter from '@/components/SiteFooter';

export const metadata = { title: 'العربية' };

/* Arabic storefront.
   The layout already works right-to-left — set dir="rtl" on <html> for this
   route group and feed translated copy through the same components.
   Translations are a content job, so this page is the placeholder your
   localisation pass fills. Prepared by McCollins Media. */
export default function Arabic() {
  return (
    <div dir="rtl" lang="ar">
      <h1 className="page-h" style={{ marginTop: 28 }}>النسخة العربية</h1>
      <p className="page-sub">
        هذه الصفحة جاهزة للترجمة. التصميم يدعم الاتجاه من اليمين إلى اليسار بالكامل.
      </p>
      <div style={{ display: 'grid', gap: 10, maxWidth: 360, marginTop: 20 }}>
        <Link className="btn dark" href="/">English store</Link>
      </div>
      <SiteFooter />
    </div>
  );
}
