import Link from 'next/link';
import { footerNav } from '@/data/nav';
import { site } from '@/lib/site';

export default function SiteFooter() {
  return (
    <footer>
      <nav>
        {footerNav.map((f) => (
          <Link key={f.href} href={f.href}>{f.label}</Link>
        ))}
        <Link href="/ar" lang="ar">العربية</Link>
      </nav>
      © {new Date().getFullYear()} {site.name}
      <div className="concept">{site.tagline}</div>
    </footer>
  );
}
