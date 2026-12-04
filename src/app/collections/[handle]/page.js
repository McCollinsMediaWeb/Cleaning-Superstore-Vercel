import Link from 'next/link';
import { notFound } from 'next/navigation';
import CollectionBrowser from '@/components/CollectionBrowser';
import SiteFooter from '@/components/SiteFooter';
import { getCollection, getCollections } from '@/lib/data';

export const revalidate = 300;

export async function generateStaticParams() {
  const cols = await getCollections();
  return cols.map((c) => ({ handle: c.handle }));
}

export async function generateMetadata({ params }) {
  const { handle } = await params;
  const c = await getCollection(handle);
  if (!c) return { title: 'Not found' };
  return { title: c.title, description: c.subtitle };
}

export default async function CollectionPage({ params }) {
  const { handle } = await params;
  const c = await getCollection(handle);
  if (!c) notFound();

  return (
    <>
      <nav className="breadcrumb">
        <Link href="/">Home</Link> › <Link href="/categories">Categories</Link> › <span>{c.title}</span>
      </nav>
      <h1 className="page-h">{c.title}</h1>
      <p className="page-sub">{c.subtitle}</p>
      <CollectionBrowser products={c.products} />
      <SiteFooter />
    </>
  );
}
