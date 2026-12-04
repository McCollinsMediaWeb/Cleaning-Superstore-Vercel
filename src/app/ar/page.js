import Link from 'next/link';
import BannerRail from '@/components/BannerRail';
import ProductCard from '@/components/ProductCard';
import MiniCard from '@/components/MiniCard';
import SectionHead from '@/components/SectionHead';
import TrustRow from '@/components/TrustRow';
import SiteFooter from '@/components/SiteFooter';
import Icon from '@/components/Icon';
import CartonSwitcher from '@/components/CartonSwitcher';
import { homeBanners, categoryArt } from '@/data/banners';
import { getCollection, getCollections, getBrands } from '@/lib/data';
import { site, wa } from '@/lib/site';

export const metadata = {
  title: 'كلينينج سوبرستور الإمارات — مستلزمات التنظيف أونلاين',
  description:
    'متجرك الشامل لمستلزمات التنظيف في الإمارات. أكثر من 3,000 منتج بأسعار المصنع مباشرة مع توصيل لجميع الإمارات.',
};
export const revalidate = 300;

const AR_BANNERS = {
  'weekend-offer': {
    kicker: 'عرض نهاية الأسبوع',
    title: 'خصم حتى 58%',
    body: 'منظفات الغسيل والمطهرات والعناية الشخصية. لفترة محدودة.',
    cta: 'تسوّق العروض',
  },
  'shop-by-carton': {
    kicker: 'تسوّق بالكرتون',
    title: 'اشترِ بالكرتون ووفّر أكثر',
    body: 'سعر أقل للعبوة على تشكيلة كليني جيني.',
    cta: 'تسوّق الكراتين',
  },
  'cleany-genie': {
    kicker: 'كليني جيني',
    title: 'قوة احترافية · 5 لتر',
    body: 'التشكيلة التي تعيد المنازل والشركات طلبها كل شهر.',
    cta: 'استكشف التشكيلة',
  },
  'trade-accounts': {
    kicker: 'لقطاع الأعمال',
    title: 'مورّد واحد لجميع احتياجاتك',
    body: 'مواد تنظيف، غسيل، ورقيات وأكياس نفايات بفواتير ضريبية.',
    cta: 'افتح حساب شركات',
  },
};

const AR_CATEGORIES = {
  cleaning: 'التنظيف',
  laundry: 'الغسيل',
  kitchen: 'المطبخ',
  washroom: 'دورات المياه',
  paper: 'الورقيات',
  'bin-bags': 'أكياس النفايات',
  'shop-by-carton': 'بالكرتون',
  deals: 'العروض',
};

const AR_PROBLEMS = [
  { label: 'انسداد المصارف', sub: 'جل ومسلكات', img: '/img/cce10edab89b.jpg', href: '/collections/cleaning' },
  { label: 'دهون الفرن والشواية', sub: 'مزيلات الدهون', img: '/img/8bb3dee77b02.jpg', href: '/collections/kitchen' },
  { label: 'آثار على الزجاج', sub: 'منظفات الزجاج', img: '/img/de9e7fd5c860.jpg', href: '/collections/cleaning' },
  { label: 'الأرضيات اليومية', sub: 'منظفات الأرضيات', img: '/img/c31fa6dd82c0.jpg', href: '/collections/cleaning' },
  { label: 'البلاط والترويبة', sub: 'منظفات عميقة', img: '/img/51ddd26012a4.jpg', href: '/collections/cleaning' },
  { label: 'بقع الغسيل', sub: 'مزيلات البقع', img: '/img/da8c9a56b665.jpg', href: '/collections/laundry' },
  { label: 'النمل والصراصير', sub: 'طعوم ومبيدات', img: '/img/4d12060208c2.jpg', href: '/collections/cleaning' },
  { label: 'الروائح الكريهة', sub: 'معطرات الجو', img: '/img/76e380b6a957.png', href: '/collections/washroom' },
];

export default async function ArabicHome() {
  const [bestSellers, deals, cartons, collections, brands] = await Promise.all([
    getCollection('best-sellers'),
    getCollection('deals'),
    getCollection('shop-by-carton'),
    getCollections(),
    getBrands(12),
  ]);

  const tiles = collections.filter((c) => Object.prototype.hasOwnProperty.call(AR_CATEGORIES, c.handle));
  const banners = homeBanners.map((b) => ({ ...b, ...(AR_BANNERS[b.id] || {}) }));
  const trustItems = [
    ['truck', 'توصيل مجاني', `للطلبات فوق ${site.freeDeliveryThreshold} درهم`],
    ['shop', 'فروعنا في عجمان وأبوظبي', 'استلام من الفرع أو زيارة'],
    ['box', 'أكثر من 3,000 منتج', 'للمنازل والمكاتب والشركات'],
    ['chat', 'دعم عبر واتساب', 'للطلبات والمرتجعات وعروض الأسعار'],
  ];

  return (
    <div dir="rtl" lang="ar">
      <div className="signin">
        <span className="ic"><Icon name="repeat" /></span>
        <div>
          <b>زرتنا من قبل؟</b>
          <span>سجّل الدخول لإعادة طلب منتجاتك المعتادة بضغطة واحدة.</span>
        </div>
        <Link href="/account">تسجيل الدخول</Link>
      </div>

      <BannerRail banners={banners} />

      <section id="cats">
        <SectionHead title="تسوّق حسب الاحتياج" linkLabel="جميع الأقسام" href="/categories" />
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
              <span className="cat-name">{AR_CATEGORIES[c.handle] || c.title}</span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <SectionHead title="ما الذي يحتاج تنظيفاً؟" sub="ابدأ من المشكلة لتصل إلى المنتج المناسب فوراً." />
        <div className="probs">
          {AR_PROBLEMS.map((p) => (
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

      {bestSellers?.products?.length > 0 && (
        <section id="again">
          <SectionHead
            title="الأكثر مبيعاً"
            sub="المنتجات التي تعيد المنازل في الإمارات طلبها باستمرار"
            linkLabel="عرض الكل"
            href="/collections/best-sellers"
          />
          <div className="hrail">
            {bestSellers.products.slice(0, 10).map((p) => (
              <MiniCard key={p.handle} product={p} />
            ))}
          </div>
        </section>
      )}

      {deals?.products?.length > 0 && (
        <section id="offers">
          <SectionHead title="العروض" sub="تخفيضات وباقات توفير مباشرة" linkLabel="عرض الكل" href="/collections/deals" />
          <div className="grid">
            {deals.products.slice(0, 6).map((p) => (
              <ProductCard key={p.handle} product={p} />
            ))}
          </div>
        </section>
      )}

      {cartons?.products?.length > 0 && (
        <section id="bulk">
          <SectionHead
            title="تسوّق بالكرتون"
            sub="اختر الكرتون لخفض تكلفة العبوة الواحدة."
            linkLabel="جميع الكراتين"
            href="/collections/shop-by-carton"
          />
          <CartonSwitcher products={cartons.products.slice(0, 3)} />
        </section>
      )}

      <section>
        <SectionHead title="تسوّق حسب العلامة التجارية" linkLabel="جميع العلامات" href="/categories" />
        <div className="brands">
          {brands.map((b, i) => (
            <Link
              key={b.handle}
              className={`brand-t${i === 0 ? ' own' : ''}`}
              href={`/search?q=${encodeURIComponent(b.name)}`}
            >
              <b>{b.name}</b>
              <span>{b.count} منتج</span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="remind">
          <h2>عروض التوفير عبر واتساب</h2>
          <p>احصل على أحدث عروض الأسبوع وأسعار الكراتين مباشرة على واتساب.</p>
          <a
            className="glass-btn"
            href={wa('مرحباً، أرغب بالاشتراك في عروض واتساب الأسبوعية')}
            target="_blank"
            rel="noopener noreferrer"
          >
            تواصل معنا عبر واتساب
          </a>
        </div>
      </section>

      <TrustRow items={trustItems} />

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 24 }}>
        <Link className="btn ghost" href="/" style={{ maxWidth: 260 }}>
          English store
        </Link>
      </div>

      <SiteFooter />
    </div>
  );
}
