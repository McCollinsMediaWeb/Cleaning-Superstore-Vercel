'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import Icon from './Icon';
import { mainNav } from '@/data/nav';
import { site } from '@/lib/site';
import { useCart } from '@/context/CartContext';

export default function Header() {
  const pathname = usePathname() || '/';
  const isAr = pathname.startsWith('/ar');
  const cart = useCart();
  const [city, setCity] = useState(site.defaultCity);
  const [open, setOpen] = useState(false);

  return (
    <>
      <header className="top">
        <div className="strip">
          <b>Free delivery</b> over AED {site.freeDeliveryThreshold} · Delivering across the UAE · Factory direct
        </div>
        <div className="wrap">
          <div className="bar">
            <Link className="logo" href="/" aria-label={`${site.name} home`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt={site.name} />
            </Link>
            <nav className="bar-nav">
              {mainNav.map((n) => (
                <Link key={n.href} href={n.href}>{n.label}</Link>
              ))}
            </nav>
            <div className="bar-actions">
              <Link
                className="lang"
                href={isAr ? '/' : '/ar'}
                lang={isAr ? 'en' : 'ar'}
                aria-label={isAr ? 'English site' : 'Arabic site'}
              >
                {isAr ? 'English' : 'عربي'}
              </Link>
              <Link className="icon-btn" href="/account" aria-label="Account"><Icon name="user" /></Link>
              <Link className="icon-btn" href="/cart" aria-label={`Cart, ${cart.count} items`}>
                <Icon name="cart" />
                <span className="count">{cart.count}</span>
              </Link>
            </div>
          </div>

          <Link className="search" href="/search" style={{ marginBottom: 8 }}>
            <Icon name="search" />
            <span style={{ flex: 1, fontSize: 16 }}>Search {site.productCount} products or brands</span>
          </Link>

          <div className="deliver">
            <Icon name="pin" />
            Deliver to{' '}
            <button type="button" onClick={() => setOpen(true)}>
              {city} <Icon name="chevDown" />
            </button>
          </div>
        </div>
      </header>

      {/* city picker */}
      <div className={`modal${open ? ' show' : ''}`} role="dialog" aria-modal="true" aria-label="Choose your emirate">
        <div className="panel">
          <div className="grab" />
          <h2 style={{ margin: '0 0 6px', fontSize: 20 }}>Deliver to</h2>
          {site.cities.map((c) => (
            <button
              key={c}
              type="button"
              className="sheet-row"
              style={{ width: '100%' }}
              onClick={() => { setCity(c); setOpen(false); }}
            >
              <span>{c}</span>
              {c === city && <Icon name="check" style={{ marginLeft: 'auto', width: 18, height: 18 }} />}
            </button>
          ))}
          <button type="button" className="btn ghost" style={{ marginTop: 14 }} onClick={() => setOpen(false)}>Close</button>
        </div>
      </div>
    </>
  );
}
