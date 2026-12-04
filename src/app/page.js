import Link from 'next/link';
import BannerRail from '@/components/BannerRail';
import VerticalBanner from '@/components/VerticalBanner';
import ProductCard from '@/components/ProductCard';
import MiniCard from '@/components/MiniCard';
import SectionHead from '@/components/SectionHead';
import TrustRow from '@/components/TrustRow';
import SiteFooter from '@/components/SiteFooter';
import Icon from '@/components/Icon';
import CartonSwitcher from '@/components/CartonSwitcher';
import WhatsAppSignup from '@/components/WhatsAppSignup';
import { homeBanners, homeHero, HERO_VARIANT, categoryArt } from '@/data/banners';
import { problems } from '@/data/nav';
import { getCollection, getCollections, getBrands } from '@/lib/data';
import { site, wa } from '@/lib/site';

export const revalidate = 300;

export default async function Home() {
  const [bestSellers, deals, cartons, collections, brands] = await Promise.all([
    getCollection('best-sellers'),
    getCollection('deals'),
    getCollection('shop-by-carton'),
    getCollections(),
    getBrands(12),
  ]);

  const tiles = collections.filter((c) =>
    ['cleaning', 'laundry', 'kitchen', 'washroom', 'paper', 'bin-bags', 'shop-by-carton', 'deals'].includes(c.handle)
  );

  return (
    <>
      {/* ---------- sign in prompt ---------- */}
      <div className="signin">
        <span className="ic"><Icon name="repeat" /></span>
        <div>
          <b>Been here before?</b>
          <span>Sign in to reorder your usual in one tap.</span>
        </div>
        <Link href="/account">Sign in</Link>
      </div>

      {/* ---------- offers ---------- */}
      {HERO_VARIANT === 'A' ? (
        <BannerRail banners={homeBanners} />
      ) : (
        <section aria-label="This month" style={{ marginTop: 18 }}>
          <VerticalBanner banner={{ ...homeHero, image: homeHero.heroImage }} priority sizes="100vw" />
        </section>
      )}

      {/* ---------- categories ---------- */}
      <section id="cats">
        <SectionHead title="Shop by need" linkLabel="All categories" href="/categories" />
        <div className="cats">
          {tiles.map((c) => (
            <Link key={c.handle} className="cat" href={`/collections/${c.handle}`} style={{ '--tint': c.tint }}>
              <span className="cat-img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={categoryArt[c.handle] || '/img/08e7cd6c1f3f.jpg'}
                  alt=""
                  loading="lazy"
                  style={c.tint === '#1d1d1f' ? { mixBlendMode: 'normal', background: '#fff', borderRadius: 12, padding: 4 } : undefined}
                />
              </span>
              <span className="cat-name">{c.title}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- problem-first entry ---------- */}
      <section>
        <SectionHead title="What needs sorting?" sub="Start from the problem, not the product name." />
        <div className="probs">
          {problems.map((p) => (
            <Link className="prob" key={p.label} href={p.href}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.img} alt="" loading="lazy" />
              <span>
                <b>{p.label}</b>
                <span>{p.sub}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- best sellers ---------- */}
      {bestSellers?.products?.length > 0 && (
        <section id="again">
          <SectionHead
            title="Best sellers"
            sub="What UAE homes reorder most"
            linkLabel="See all"
            href="/collections/best-sellers"
          />
          <div className="hrail">
            {bestSellers.products.slice(0, 10).map((p) => (
              <MiniCard key={p.handle} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* ---------- deals ---------- */}
      {deals?.products?.length > 0 && (
        <section id="offers">
          <SectionHead title="Deals" sub="Live markdowns across the range" linkLabel="See all" href="/collections/deals" />
          <div className="grid">
            {deals.products.slice(0, 6).map((p) => (
              <ProductCard key={p.handle} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* ---------- carton switcher ---------- */}
      {cartons?.products?.length > 0 && (
        <section id="bulk">
          <SectionHead
            title="Shop by carton"
            sub="Switch to the carton and see the price per unit drop."
            linkLabel="All cartons"
            href="/collections/shop-by-carton"
          />
          <CartonSwitcher products={cartons.products.slice(0, 3)} />
        </section>
      )}

      {/* ---------- brands ---------- */}
      <section>
        <SectionHead title="Shop by brand" linkLabel="All brands" href="/categories" />
        <div className="brands">
          {brands.map((b, i) => (
            <Link
              key={b.handle}
              className={`brand-t${i === 0 ? ' own' : ''}`}
              href={`/search?q=${encodeURIComponent(b.name)}`}
            >
              <b>{b.name}</b>
              <span>{b.count} products</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- WhatsApp list ---------- */}
      <section className="only-new">
        <WhatsAppSignup />
      </section>

      <TrustRow />
      <SiteFooter />
    </>
  );
}
