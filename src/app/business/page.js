import SectionHead from '@/components/SectionHead';
import ProductCard from '@/components/ProductCard';
import QuoteForm from '@/components/QuoteForm';
import SiteFooter from '@/components/SiteFooter';
import Icon from '@/components/Icon';
import { getCollection } from '@/lib/data';

export const metadata = {
  title: 'Trade accounts and cartons',
  description: 'One supplier for offices, factories, villas and facilities. Carton pricing, VAT invoices and monthly restock across the UAE.',
};
export const revalidate = 300;

export default async function Business() {
  const cartons = await getCollection('shop-by-carton');
  return (
    <>
      <div className="usual" style={{ marginTop: 16, padding: '22px 18px' }}>
        <span style={{ color: 'var(--yel)' }}><Icon name="factory" /></span>
        <h1 style={{ margin: '10px 0 6px', fontSize: 28, lineHeight: '32px', letterSpacing: '-.8px' }}>Trade and business</h1>
        <p style={{ fontSize: 14, lineHeight: '20px' }}>
          Buy by the carton for a lower price per unit. Offices, factories, villas, clinics and facilities can open an account and order on invoice.
        </p>
      </div>

      <section>
        <SectionHead title="Why a trade account" />
        <div className="trust">
          <div className="t"><Icon name="doc" /><b>VAT invoices</b><span>In your company name</span></div>
          <div className="t"><Icon name="box" /><b>Carton pricing</b><span>Quoted on your list</span></div>
          <div className="t"><Icon name="repeat" /><b>Scheduled restock</b><span>Same order, every month</span></div>
          <div className="t"><Icon name="chat" /><b>One contact</b><span>WhatsApp account manager</span></div>
        </div>
      </section>

      {cartons?.products?.length > 0 && (
        <section>
          <SectionHead title="Cartons" sub="The lines businesses reorder most" linkLabel="All cartons" href="/collections/shop-by-carton" />
          <div className="grid">
            {cartons.products.slice(0, 6).map((p) => <ProductCard key={p.handle} product={p} />)}
          </div>
        </section>
      )}

      <section id="quote">
        <div className="card" style={{ padding: 18 }}>
          <h2 style={{ margin: 0, fontSize: 22, letterSpacing: '-.4px' }}>Request a quote</h2>
          <p style={{ margin: '6px 0 4px', fontSize: 14, color: 'var(--mute)' }}>
            Tell us what you need. We reply on WhatsApp within working hours.
          </p>
          <QuoteForm />
        </div>
      </section>
      <SiteFooter />
    </>
  );
}
