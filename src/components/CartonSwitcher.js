'use client';
/* The concept's single / carton toggle. Per-unit price is computed from the
   title, never typed, so the figure on screen can't drift from the price.
   Prepared by McCollins Media. */
import { useState } from 'react';
import Link from 'next/link';
import ProductImage from './ProductImage';
import { useCart } from '@/context/CartContext';
import { money, unitSize } from '@/lib/format';
import Icon from './Icon';
import { wa } from '@/lib/site';

function perUnit(p) {
  const u = unitSize(p.title);
  if (!u || !u.qty) return null;
  return `${money(p.price / u.qty)} per ${u.unit}`;
}

export default function CartonSwitcher({ products = [] }) {
  return (
    <div className="bulk-wrap">
      <div className="bulk-list">
        {products.map((p) => <Row key={p.handle} product={p} />)}
      </div>
      <div className="quote">
        <div>
          <b>Buying for a business?</b>
          <span>Offices, villas and facilities get a custom quote.</span>
        </div>
        <Link href="/business">
          <Icon name="chat" style={{ width: 16, height: 16 }} /> Get a quote
        </Link>
      </div>
    </div>
  );
}

function Row({ product }) {
  const cart = useCart();
  const [mode, setMode] = useState('single');
  const u = unitSize(product.title);
  const label = u ? `1 × ${u.qty} ${u.unit}` : 'Single';

  return (
    <article className={`bulk${mode === 'carton' ? ' carton' : ''}`}>
      <div className="bulk-img">
        <ProductImage src={product.images?.[0]} alt={product.title} sizes="140px" blend />
      </div>
      <div className="bulk-body">
        <div className="brand">{product.brand}</div>
        <h3>{product.title}</h3>
        <div className="seg" role="tablist">
          <button type="button" className={mode === 'single' ? 'on' : undefined} onClick={() => setMode('single')} role="tab" aria-selected={mode === 'single'}>
            {label}
          </button>
          <button type="button" className={mode === 'carton' ? 'on' : undefined} onClick={() => setMode('carton')} role="tab" aria-selected={mode === 'carton'}>
            This carton
          </button>
        </div>
        <div className="bulk-price">
          <span className="big">{money(product.price)}</span>
          {perUnit(product) && <span className="unit">{perUnit(product)}</span>}
        </div>
        <button
          type="button"
          className="btn-add"
          onClick={() =>
            cart.add({
              id: product.handle, handle: product.handle, title: product.title,
              price: product.price, compareAt: product.compareAt || null,
              image: product.images?.[0] || null,
          variantId: product.variantId || null,
            })
          }
        >
          Add to cart
        </button>
      </div>
    </article>
  );
}
