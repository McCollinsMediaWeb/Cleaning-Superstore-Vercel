'use client';
import Link from 'next/link';
import ProductImage from './ProductImage';
import Stepper from './Stepper';
import { useCart } from '@/context/CartContext';
import { money } from '@/lib/format';

export default function MiniCard({ product, meta }) {
  const cart = useCart();
  if (!product) return null;
  const cartId = product.handle || product.variantId || product.title;
  const qty = cart.qtyOf(cartId);
  const img = <ProductImage src={product.images?.[0]} alt={product.title} sizes="158px" />;
  return (
    <article className="mini">
      {product.handle ? (
        <Link href={`/products/${product.handle}`} className="mini-img">{img}</Link>
      ) : (
        <div className="mini-img">{img}</div>
      )}
      {meta && <div className="mini-meta">{meta}</div>}
      <h3 className="mini-name">
        {product.handle ? <Link href={`/products/${product.handle}`}>{product.title}</Link> : product.title}
      </h3>
      <div className="mini-foot">
        <span className="price">{money(product.price)}</span>
        <Stepper
          value={qty}
          onChange={(n) => {
            if (n > qty) {
              cart.add({
                id: cartId, handle: product.handle || null, title: product.title,
                price: product.price, compareAt: product.compareAt || null,
                image: product.images?.[0] || null,
                variantId: product.variantId || null,
              }, n - qty);
            } else {
              cart.setQty(cartId, n);
            }
          }}
        />
      </div>
    </article>
  );
}
