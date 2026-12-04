import Link from 'next/link';
import SectionHead from '@/components/SectionHead';
import SiteFooter from '@/components/SiteFooter';
import Icon from '@/components/Icon';
import { getCollections, getBrands } from '@/lib/data';
import { problems } from '@/data/nav';
import { categoryArt } from '@/data/banners';
import { site } from '@/lib/site';

export const metadata = { title: 'Categories' };
export const revalidate = 300;

export default async function Categories() {
  const [collections, brands] = await Promise.all([getCollections(), getBrands(12)]);

  return (
    <>
      <h1 className="page-h">Categories</h1>
      <p className="page-sub">Everything for home, office and business.</p>

      <Link className="search" href="/search" style={{ marginTop: 14 }}>
        <Icon name="search" />
        <span style={{ flex: 1, fontSize: 16 }}>Search {site.productCount} products</span>
      </Link>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, margin: '6px 0 18px' }}>
        <Link href="/collections/shop-by-carton" className="card" style={{ padding: 16, background: 'var(--ink)', color: '#fff', display: 'flex', flexDirection: 'column', gap: 6, minHeight: 104 }}>
          <span style={{ color: 'var(--yel)' }}><Icon name="box" /></span>
          <b>Shop by carton</b>
          <span style={{ fontSize: 12.5, color: 'rgba(255,255,255,.7)' }}>Lower price per unit</span>
        </Link>
        <Link href="/collections/deals" className="card" style={{ padding: 16, background: 'var(--yel)', display: 'flex', flexDirection: 'column', gap: 6, minHeight: 104 }}>
          <Icon name="tag" />
          <b>Deals</b>
          <span style={{ fontSize: 12.5, color: '#3a3a3c' }}>Live markdowns</span>
        </Link>
      </div>

      <SectionHead title="Shop by problem" />
      <div className="probs" style={{ marginBottom: 18 }}>
        {problems.map((p) => (
          <Link className="prob" key={p.label} href={p.href}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.img} alt="" loading="lazy" />
            <span><b>{p.label}</b><span>{p.sub}</span></span>
          </Link>
        ))}
      </div>

      <SectionHead title="Shop by brand" />
      <div className="brands" style={{ marginBottom: 22 }}>
        {brands.map((b, i) => (
          <Link key={b.handle} className={`brand-t${i === 0 ? ' own' : ''}`} href={`/search?q=${encodeURIComponent(b.name)}`}>
            <b>{b.name}</b><span>{b.count} products</span>
          </Link>
        ))}
      </div>

      <SectionHead title="All departments" />
      <div className="cat-list" style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0,1fr)' }}>
        {collections.map((c) => (
          <Link key={c.handle} className="card" href={`/collections/${c.handle}`} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 12, minHeight: 92 }}>
            <span style={{ width: 68, height: 68, borderRadius: 18, background: c.tint === '#1d1d1f' ? '#EFEFF1' : c.tint, display: 'grid', placeItems: 'center', flex: 'none', padding: 8 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={categoryArt[c.handle] || '/img/08e7cd6c1f3f.jpg'} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', mixBlendMode: 'multiply' }} />
            </span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <b style={{ display: 'block', fontSize: 16 }}>{c.title}</b>
              <span style={{ display: 'block', fontSize: 13, color: 'var(--mute)', marginTop: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.subtitle}</span>
            </span>
            <span style={{ color: 'var(--mute2)' }}><Icon name="chev" /></span>
          </Link>
        ))}
      </div>
      <SiteFooter />
    </>
  );
}
