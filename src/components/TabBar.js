'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from './Icon';
import { tabNav } from '@/data/nav';
import { useCart } from '@/context/CartContext';

export default function TabBar() {
  const path = usePathname() || '/';
  const cart = useCart();
  return (
    <nav className="tabs" aria-label="Main">
      {tabNav.map((t) => {
        const on = t.href === '/' ? path === '/' : path.startsWith(t.href);
        return (
          <Link key={t.href} href={t.href} className={on ? 'on' : undefined} aria-current={on ? 'page' : undefined}>
            <Icon name={t.icon} />
            {t.label}
            {t.badge && cart.count > 0 && <span className="count">{cart.count}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
