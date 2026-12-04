import Link from 'next/link';
import { notFound } from 'next/navigation';
import ProductBuy from '@/components/ProductBuy';
import ProductCard from '@/components/ProductCard';
import SectionHead from '@/components/SectionHead';
import SiteFooter from '@/components/SiteFooter';
import { getProduct, getAllProducts, getRelated } from '@/lib/data';
import { site } from '@/lib/site';

export const revalidate = 300;

export async function generateStaticParams() {
  const all = await getAllProducts();
  return all.map((p) => ({ handle: p.handle }));
}

export async function generateMetadata({ params }) {
  const { handle } = await params;
  const p = await getProduct(handle);
  if (!p) return { title: 'Not found' };
  return {
    title: p.title,
    description: p.description?.slice(0, 160) || `${p.title} from Cleaning Superstore UAE.`,
    openGraph: { images: p.images?.[0] ? [p.images[0]] : [] },
  };
}

export default async function ProductPage({ params }) {
  const { handle } = await params;
  const product = await getProduct(handle);
  if (!product) notFound();
  const related = await getRelated(handle, 6);

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    image: product.images,
    brand: { '@type': 'Brand', name: product.brand },
    sku: product.sku || product.handle,
    offers: {
      '@type': 'Offer',
      price: product.price.toFixed(2),
      priceCurrency: 'AED',
      availability: product.available ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: `${site.url}/products/${product.handle}`,
    },
  };

  return (
    <div className="has-buybar">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <nav className="breadcrumb">
        <Link href="/">Home</Link> › <Link href="/categories">Categories</Link> › <span>{product.title}</span>
      </nav>
      <ProductBuy product={product} />
      {related.length > 0 && (
        <section>
          <SectionHead title="You may also like" />
          <div className="grid">{related.map((p) => <ProductCard key={p.handle} product={p} />)}</div>
        </section>
      )}
      <SiteFooter />
    </div>
  );
}
