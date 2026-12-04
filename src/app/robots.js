import { site } from '@/lib/site';

export default function robots() {
  if (!site.indexable) {
    // Allow crawling so search engines read meta/X-Robots-Tag noindex and drop pages cleanly.
    return {
      rules: [{ userAgent: '*', allow: '/' }],
    };
  }
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/cart', '/checkout', '/account'] }],
    sitemap: `${site.url}/sitemap.xml`,
  };
}
