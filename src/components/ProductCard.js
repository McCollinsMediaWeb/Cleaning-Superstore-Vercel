'use client';
import Link from 'next/link';
import ProductImage from './ProductImage';
import AddButton from './AddButton';
import { money, pct } from '@/lib/format';

export default function ProductCard({ product, priority = false }) {
  if (!product) return null;
  const off = pct(product.price, product.compareAt);
  return (
    <article className="prod">
      <Link href={`/products/${product.handle}`} className="prod-img">
        {off > 0 && <span className="tag">−{off}%</span>}
        <ProductImage src={product.images?.[0]} alt={product.title} priority={priority} />
      </Link>
      {product.brand && <div className="prod-brand">{product.brand}</div>}
      <h3 className="prod-name">
        <Link href={`/products/${product.handle}`}>{product.title}</Link>
      </h3>
      <div className="prod-foot">
        <span className="price">
          {money(product.price)}
          {product.compareAt ? <s>{money(product.compareAt)}</s> : null}
        </span>
        <AddButton product={product} />
      </div>
    </article>
  );
}
