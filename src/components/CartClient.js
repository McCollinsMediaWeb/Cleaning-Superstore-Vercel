'use client';
import Link from 'next/link';
import { useState } from 'react';
import CheckoutButton from './CheckoutButton';
import { useCart } from '@/context/CartContext';
import Stepper from './Stepper';
import ProductImage from './ProductImage';
import Icon from './Icon';
import { money } from '@/lib/format';
import { site } from '@/lib/site';

export default function CartClient() {
  const cart = useCart();
  const [promo, setPromo] = useState('');

  if (!cart.ready) return <div className="card empty-state">Loading your cart…</div>;

  if (cart.items.length === 0) {
    return (
      <div className="card empty-state" style={{ marginTop: 16 }}>
        <p style={{ marginTop: 0 }}>Your cart is empty.</p>
        <Link className="btn dark" href="/categories" style={{ maxWidth: 260, margin: '0 auto' }}>Start shopping</Link>
      </div>
    );
  }

  const delivery = cart.freeDelivery ? 0 : 20;
  const pctFull = Math.min(100, (cart.subtotal / site.freeDeliveryThreshold) * 100);

  return (
    <div className="cart-grid">
      <div>
        <div className="cmeter">
          <span>
            {cart.freeDelivery
              ? 'Free delivery unlocked'
              : <>Add <b>{money(cart.toFree)}</b> more for free delivery</>}
          </span>
          <div className="track"><div className="fill" style={{ width: `${pctFull}%` }} /></div>
        </div>

        <div>
          {cart.items.map((it) => (
            <div className="citem" key={it.id}>
              {it.handle ? (
                <Link href={`/products/${it.handle}`} className="ci-img" style={{ position: 'relative' }}>
                  <ProductImage src={it.image} alt={it.title} sizes="84px" blend />
                </Link>
              ) : (
                <div className="ci-img" style={{ position: 'relative' }}>
                  <ProductImage src={it.image} alt={it.title} sizes="84px" blend />
                </div>
              )}
              <div className="ci-body">
                <div className="ci-top">
                  <h3>{it.title}</h3>
                  <button type="button" className="rm" aria-label={`Remove ${it.title}`} onClick={() => cart.remove(it.id)}>
                    <Icon name="trash" style={{ width: 18, height: 18 }} />
                  </button>
                </div>
                <div className="ci-bot">
                  <span className="price">
                    {money(it.price * it.qty)}
                    {it.compareAt ? <s>{money(it.compareAt * it.qty)}</s> : null}
                  </span>
                  <Stepper value={it.qty} min={1} onChange={(n) => cart.setQty(it.id, n)} />
                </div>
              </div>
            </div>
          ))}
        </div>

        <Link className="btn ghost" href="/categories" style={{ marginTop: 10 }}>Keep shopping</Link>
      </div>

      <div className="cart-side">
        <div className="card" style={{ padding: 16, marginTop: 14 }}>
          <label className="lab" style={{ marginTop: 0 }} htmlFor="promo">Promo code</label>
          <div className="promo">
            <input id="promo" className="field" placeholder="Enter code" value={promo} onChange={(e) => setPromo(e.target.value)} />
            <button type="button" onClick={() => cart.say(promo.trim() ? 'Code applied at checkout' : 'Enter a code first')}>Apply</button>
          </div>
        </div>

        <div className="card" style={{ padding: 16, marginTop: 12 }}>
          <div className="sum-row"><span>Subtotal</span><span>{money(cart.subtotal)}</span></div>
          {cart.saved > 0 && <div className="sum-row"><span>You save</span><span style={{ color: '#1d7a3a' }}>−{money(cart.saved)}</span></div>}
          <div className="sum-row"><span>Delivery</span><span>{delivery === 0 ? 'Free' : money(delivery)}</span></div>
          <div className="sum-row tot"><span>Total</span><span>{money(cart.subtotal + delivery)}</span></div>
          <div style={{ fontSize: 12, color: 'var(--mute)', marginTop: 4 }}>VAT included</div>
        </div>

        <CheckoutButton discountCode={promo} />
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 10, fontSize: 12, color: 'var(--mute)' }}>
          Card · Apple Pay · Tabby · Cash on delivery
        </div>
      </div>
    </div>
  );
}
