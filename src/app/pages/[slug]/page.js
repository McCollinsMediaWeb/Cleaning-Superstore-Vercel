import { notFound } from 'next/navigation';
import SiteFooter from '@/components/SiteFooter';
import { staticPages } from '@/data/nav';

export const dynamicParams = false;
export async function generateStaticParams() {
  return Object.keys(staticPages).map((slug) => ({ slug }));
}
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = staticPages[slug];
  return p ? { title: p.title, description: p.sub } : { title: 'Not found' };
}

export default async function StaticPage({ params }) {
  const { slug } = await params;
  const page = staticPages[slug];
  if (!page) notFound();
  return (
    <>
      <h1 className="page-h">{page.title}</h1>
      <p className="page-sub">{page.sub}</p>
      <div className="card" style={{ padding: '0 16px', marginTop: 14 }}>
        {page.blocks.map(([t, body], i) => (
          <details className="acc" key={t} open={i === 0} style={i === 0 ? { borderTop: 0 } : undefined}>
            <summary>{t}<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg></summary>
            <p>{body}</p>
          </details>
        ))}
      </div>
      <SiteFooter />
    </>
  );
}
