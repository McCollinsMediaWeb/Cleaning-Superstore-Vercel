'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Icon from './Icon';
import { useCart } from '@/context/CartContext';
import { money } from '@/lib/format';
import { site } from '@/lib/site';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeCustomerHero() {
  const cart = useCart();
  const router = useRouter();
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    let active = true;
    fetch('/api/customer/summary', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.signedIn) setSummary(data);
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  if (!summary?.signedIn) {
    return (
      <div className="signin">
        <span className="ic"><Icon name="repeat" /></span>
        <div>
          <b>Been here before?</b>
          <span>Sign in to reorder your usual in one tap.</span>
        </div>
        <Link href="/account">Sign in</Link>
      </div>
    );
  }

  const { customer, ordersCount, inProgressCount, usualOrder } = summary;
  const greeting = getGreeting();
  const subtitle = inProgressCount > 0
    ? `${inProgressCount} order${inProgressCount === 1 ? '' : 's'} on the way · reorder your regulars in one tap.`
    : ordersCount > 0
      ? `Last ordered ${usualOrder?.when || 'recently'} · ready to reorder in one tap.`
      : 'Signed in with Shopify · place an order to unlock 1-tap reordering.';

  const reorderAll = () => {
    if (!usualOrder?.items?.length) return;
    for (const it of usualOrder.items) {
      cart.add(
        {
          id: it.handle || it.variantId || it.title,
          handle: it.handle || null,
          title: it.title,
          price: Number(it.price || 0),
          compareAt: it.compareAt || null,
          image: it.image || null,
          variantId: it.variantId || null,
        },
        it.quantity
      );
    }
    cart.say('Added your usual order to cart');
    router.push('/cart');
  };

  return (
    <div className="top-row" style={{ marginTop: 18 }}>
      <div>
        <div className="hello" style={{ marginTop: 0 }}>
          <div>
            <h1>{greeting}{customer.firstName ? `, ${customer.firstName}` : ''}</h1>
            <p>{subtitle}</p>
          </div>
          <Link className="avatar" href="/account" aria-label="Your account">
            {customer.initial}
          </Link>
        </div>

        <div className="quick-grid">
          <Link className="qa hl" href="/orders">
            <span className="ic"><Icon name="repeat" /></span>
            Buy again
          </Link>
          <Link className="qa" href="/collections/shop-by-carton">
            <span className="ic"><Icon name="box" /></span>
            Bulk buy
          </Link>
          <Link className="qa" href="/orders">
            <span className="ic"><Icon name="doc" /></span>
            My orders
            {ordersCount > 0 && (
              <small>{inProgressCount > 0 ? `${inProgressCount} on the way` : `${ordersCount} placed`}</small>
            )}
          </Link>
          <Link className="qa" href="/account">
            <span className="ic"><Icon name="user" /></span>
            Account
            <small>{customer.firstName || 'Profile'}</small>
          </Link>
        </div>
      </div>

      {usualOrder ? (
        <div className="usual" style={{ marginTop: 0 }}>
          <div className="usual-top">
            <div>
              <h2>Your usual order</h2>
              <p>{usualOrder.totalQty} item{usualOrder.totalQty === 1 ? '' : 's'} · last ordered {usualOrder.when}</p>
            </div>
            <Link className="edit" href="/orders">Edit</Link>
          </div>

          <div className="thumbs">
            {usualOrder.items.slice(0, 5).map((it, idx) => (
              <span className="thumb" key={it.variantId || it.handle || idx}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {it.image && <img src={it.image} alt={it.title} />}
                {it.quantity > 1 && <b>×{it.quantity}</b>}
              </span>
            ))}
            {usualOrder.items.length > 5 && (
              <span className="thumb more">+{usualOrder.items.length - 5}</span>
            )}
          </div>

          <button type="button" className="glass-btn" onClick={reorderAll}>
            <Icon name="repeat" />
            Reorder all · {money(usualOrder.total)}
          </button>

          <div className="fine">
            {usualOrder.total >= site.freeDeliveryThreshold
              ? 'Free delivery included · Delivered across the UAE'
              : `Add ${money(site.freeDeliveryThreshold - usualOrder.total)} more for free delivery`}
          </div>
        </div>
      ) : (
        <div className="usual" style={{ marginTop: 0 }}>
          <div className="usual-top">
            <div>
              <h2>Your usual order</h2>
              <p>Once you place an order, reorder your regulars in one tap.</p>
            </div>
            <Link className="edit" href="/orders">Orders</Link>
          </div>
          <Link className="glass-btn" href="/collections/best-sellers" style={{ marginTop: 18 }}>
            <Icon name="repeat" />
            Shop best sellers
          </Link>
          <div className="fine">Free delivery over AED {site.freeDeliveryThreshold}</div>
        </div>
      )}
    </div>
  );
}
