import Link from 'next/link';
import SiteFooter from '@/components/SiteFooter';
import Icon from '@/components/Icon';

export const metadata = { title: 'Checkout' };

/* Checkout is the one screen that must live on your payment stack.
   This page holds the place and the layout; wire it to your provider's
   hosted checkout or embed their elements here.
   Prepared by McCollins Media. */
export default function Checkout() {
  return (
    <>
      <h1 className="page-h">Checkout</h1>
      <p className="page-sub">Delivery, payment and confirmation.</p>

      <div className="card" style={{ padding: 20, marginTop: 16 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <span className="ic" style={{ width: 44, height: 44, borderRadius: 14, background: 'var(--yel)', display: 'grid', placeItems: 'center', flex: 'none' }}>
            <Icon name="card" />
          </span>
          <div>
            <b style={{ fontSize: 16, display: 'block' }}>Connect your payment provider here</b>
            <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--mute)', lineHeight: '20px' }}>
              The cart, totals and free-delivery rule are already calculated and available from
              <code style={{ background: 'var(--bg)', padding: '2px 6px', borderRadius: 6, margin: '0 4px' }}>useCart()</code>.
              Hand that payload to your provider&apos;s hosted checkout, or render their fields in this card.
            </p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gap: 10, maxWidth: 360, marginTop: 20 }}>
        <Link className="btn ghost" href="/cart">Back to cart</Link>
      </div>
      <SiteFooter />
    </>
  );
}
