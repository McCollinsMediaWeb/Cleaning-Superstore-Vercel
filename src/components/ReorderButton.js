'use client';
import { useCart } from '@/context/CartContext';
import Icon from './Icon';

export default function ReorderButton({ items = [], orderName = '' }) {
  const cart = useCart();
  const valid = items.filter((it) => it && it.title && (it.variantId || it.handle));
  if (valid.length === 0) return null;

  const reorder = () => {
    for (const it of valid) {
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
        Math.max(1, Number(it.quantity || 1))
      );
    }
    cart.say(orderName ? `Added ${orderName} to cart` : 'Added order items to cart');
  };

  return (
    <button type="button" className="btn dark" style={{ height: 44, fontSize: 14 }} onClick={reorder}>
      <Icon name="repeat" style={{ width: 16, height: 16 }} /> Reorder all
    </button>
  );
}
