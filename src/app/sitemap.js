import { getAllProducts, getCollections } from '@/lib/data';
import { site } from '@/lib/site';
import { staticPages } from '@/data/nav';

export default async function sitemap() {
  const [products, collections] = await Promise.all([getAllProducts(), getCollections()]);
  const now = new Date();
  return [
    { url: site.url, lastModified: now, priority: 1 },
    { url: `${site.url}/categories`, lastModified: now, priority: 0.8 },
    { url: `${site.url}/business`, lastModified: now, priority: 0.7 },
    ...collections.map((c) => ({ url: `${site.url}/collections/${c.handle}`, lastModified: now, priority: 0.8 })),
    ...products.map((p) => ({ url: `${site.url}/products/${p.handle}`, lastModified: now, priority: 0.6 })),
    ...Object.keys(staticPages).map((s) => ({ url: `${site.url}/pages/${s}`, lastModified: now, priority: 0.4 })),
  ];
}
