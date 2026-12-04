'use client';
/* Sends the browser cart to Shopify and forwards the shopper to Shopify's
   own checkout. Checkout cannot be embedded, so this is a full-page redirect.
   Before Shopify credentials exist it falls back to the placeholder page
   rather than failing silently. Prepared by McCollins Media. */
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useCart } from '@/context/CartContext';

export default function CheckoutButton({ discountCode = '' }) {
  const cart = useCart();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const go = async () => {
    if (busy || cart.items.length === 0) return;
    setBusy(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lines: cart.items.map((i) => ({ variantId: i.variantId, quantity: i.qty })),
          discountCode: discountCode?.trim() || undefined,
        }),
      });
      const data = await res.json();

      if (data.ok && data.url) {
        window.location.href = data.url;   // full-page redirect, as Shopify requires
        return;
      }

      if (data.reason === 'not-configured') {
        router.push('/checkout');          // Shopify not connected yet
        return;
      }

      cart.say(data.message || 'Checkout is unavailable right now');
    } catch {
      cart.say('Could not reach checkout. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      className="btn yel"
      style={{ marginTop: 14, height: 56 }}
      onClick={go}
      disabled={busy || cart.items.length === 0}
    >
      {busy ? 'Taking you to checkout…' : 'Checkout securely'}
    </button>
  );
}
