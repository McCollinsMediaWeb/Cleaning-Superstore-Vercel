'use client';
import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { money } from '@/lib/format';
import { site } from '@/lib/site';

export default function Meter() {
  const cart = useCart();
  const path = usePathname() || '/';
  if (!cart.ready || path.startsWith('/cart') || path.startsWith('/checkout')) return null;
  const pctFull = Math.min(100, (cart.subtotal / site.freeDeliveryThreshold) * 100);
  return (
    <div className="meter" role="status">
      <span>
        {cart.freeDelivery ? (
          <>Free delivery unlocked</>
        ) : (
          <>Add <b>{money(cart.toFree)}</b> for free delivery</>
        )}
      </span>
      <span className="track"><span className="fill" style={{ width: `${pctFull}%` }} /></span>
    </div>
  );
}
