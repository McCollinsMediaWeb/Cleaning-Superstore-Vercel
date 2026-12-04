import { Suspense } from 'react';
import SearchClient from '@/components/SearchClient';
import SiteFooter from '@/components/SiteFooter';
import { getAllProducts } from '@/lib/data';

export const metadata = { title: 'Search' };

export default async function SearchPage() {
  const products = await getAllProducts();
  return (
    <>
      <h1 className="page-h">Search</h1>
      <Suspense fallback={<div className="card empty-state">Loading…</div>}>
        <SearchClient products={products} />
      </Suspense>
      <SiteFooter />
    </>
  );
}
