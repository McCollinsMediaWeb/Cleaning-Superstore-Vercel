'use client';
import { useState } from 'react';
import { useCart } from '@/context/CartContext';
import Icon from './Icon';

export default function AddButton({ product, label }) {
  const cart = useCart();
  const [done, setDone] = useState(false);
  if (!product) return null;
  return (
    <button
      type="button"
      className={`quick${done ? ' done' : ''}`}
      aria-label={label || `Add ${product.title} to cart`}
      onClick={(e) => {
        e.preventDefault();
        cart.add({
          id: product.handle,
          handle: product.handle,
          title: product.title,
          price: product.price,
          compareAt: product.compareAt || null,
          image: product.images?.[0] || null,
          variantId: product.variantId || null,
        });
        setDone(true);
        setTimeout(() => setDone(false), 1100);
      }}
    >
      <Icon name={done ? 'check' : 'plus'} />
    </button>
  );
}
