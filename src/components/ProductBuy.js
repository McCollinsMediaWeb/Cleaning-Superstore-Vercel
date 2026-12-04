'use client';
/* Gallery, quantity and the sticky buy bar.
   Per-litre figures are computed from the title, so the number on the page and
   the number in the catalogue cannot drift apart. Prepared by McCollins Media. */
import { useRef, useState } from 'react';
import Image from 'next/image';
import { useCart } from '@/context/CartContext';
import Stepper from './Stepper';
import Icon from './Icon';
import { money, pct, unitSize } from '@/lib/format';
import { site } from '@/lib/site';

export default function ProductBuy({ product }) {
  const cart = useCart();
  const [qty, setQty] = useState(1);
  const [slide, setSlide] = useState(0);
  const [remind, setRemind] = useState(false);
  const track = useRef(null);

  const images = product.images?.length ? product.images : [null];
  const off = pct(product.price, product.compareAt);
  const u = unitSize(product.title);
  const per = u && u.qty ? `${money(product.price / u.qty)} per ${u.unit}` : null;

  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    setSlide(Math.round(el.scrollLeft / el.clientWidth));
  };

  const add = () =>
    cart.add(
      {
        id: product.handle, handle: product.handle, title: product.title,
        price: product.price, compareAt: product.compareAt || null,
        image: product.images?.[0] || null,
          variantId: product.variantId || null,
      },
      qty
    );

  return (
    <>
      <div className="pdp">
        <div className="gal">
          <div className="g-track" ref={track} onScroll={onScroll}>
            {images.map((src, i) => (
              <div className="g-slide" key={src || i}>
                <div style={{ position: 'relative', width: '100%', aspectRatio: '1' }}>
                  {src ? (
                    <Image src={src} alt={`${product.title} image ${i + 1}`} fill priority={i === 0}
                           sizes="(min-width:900px) 520px, 100vw"
                           style={{ objectFit: 'contain', background: '#fff', borderRadius: 'var(--r-xl)', padding: 18 }} />
                  ) : (
                    <span className="skeleton" style={{ position: 'absolute', inset: 0 }} />
                  )}
                </div>
              </div>
            ))}
          </div>
          {images.length > 1 && (
            <div className="dots">{images.map((s, i) => <i key={i} className={i === slide ? 'on' : undefined} />)}</div>
          )}
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="pdp-brand">{product.brand}{product.sku ? ` · ${product.sku}` : ''}</div>
          </div>
          <h1 className="pdp-title">{product.title}</h1>

          <div className="pdp-price">
            <b>{money(product.price)}</b>
            {product.compareAt ? <s>{money(product.compareAt)}</s> : null}
            {off > 0 && <span className="tag" style={{ position: 'static' }}>−{off}%</span>}
            <span>{per ? `${per} · ` : ''}VAT included</span>
          </div>

          <div className="card" style={{ marginTop: 12 }}>
            <div className="opt">
              <span className="ic"><Icon name="bell" /></span>
              <div>
                <b>Restock reminder</b>
                <span>We&apos;ll message you when it&apos;s time to reorder</span>
              </div>
              <button type="button" className={`switch${remind ? ' on' : ''}`} aria-pressed={remind}
                      aria-label="Turn on restock reminder" onClick={() => { setRemind((v) => !v); cart.say(remind ? 'Reminder off' : 'Reminder set'); }} />
            </div>
          </div>

          <div className="facts">
            <div className="fact"><b>Delivered UAE-wide</b>From our Ajman and Abu Dhabi stores</div>
            <div className="fact"><b>{product.available ? 'In stock' : 'Out of stock'}</b>{product.type || 'Cleaning supplies'}</div>
            <div className="fact"><Icon name="truck" style={{ width: 18, height: 18 }} /><b>Free delivery</b>On orders over AED {site.freeDeliveryThreshold}</div>
            <div className="fact"><Icon name="factory" style={{ width: 18, height: 18 }} /><b>Business order?</b><a href="/business" style={{ textDecoration: 'underline' }}>Get a quote</a></div>
          </div>

          {product.description && (
            <div className="card" style={{ padding: '0 16px', marginTop: 16 }}>
              <details className="acc" open style={{ borderTop: 0 }}>
                <summary>Description <Icon name="chevDown" /></summary>
                <p>{product.description}</p>
              </details>
              <details className="acc">
                <summary>Delivery and returns <Icon name="chevDown" /></summary>
                <p>Delivering across the UAE. Free delivery on orders over AED {site.freeDeliveryThreshold}. See the returns page for details.</p>
              </details>
            </div>
          )}
        </div>
      </div>

      <div className="buybar">
        <div className="bb-price">
          <b>{money(product.price * qty)}</b>
          <span>{qty} × {money(product.price)}</span>
        </div>
        <Stepper value={qty} onChange={setQty} min={1} />
        <button type="button" className="btn dark" onClick={add} disabled={!product.available}>
          {product.available ? 'Add to cart' : 'Out of stock'}
        </button>
      </div>
    </>
  );
}
