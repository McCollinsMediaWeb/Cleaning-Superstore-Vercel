'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Icon from './Icon';
import AddButton from './AddButton';
import ProductImage from './ProductImage';
import { money } from '@/lib/format';
import { site } from '@/lib/site';

export default function SearchClient({ products = [] }) {
  const sp = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState(sp.get('q') || '');

  useEffect(() => { setQ(sp.get('q') || ''); }, [sp]);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return [];
    const terms = needle.split(/\s+/);
    return products
      .filter((p) => {
        const hay = `${p.title} ${p.brand} ${p.type} ${(p.tags || []).join(' ')}`.toLowerCase();
        return terms.every((t) => hay.includes(t));
      })
      .slice(0, 60);
  }, [q, products]);

  const submit = (e) => {
    e.preventDefault();
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <>
      <form onSubmit={submit}>
        <label className="search" role="search" style={{ marginTop: 14 }}>
          <Icon name="search" />
          <input
            type="search"
            placeholder={`Search ${site.productCount} products`}
            aria-label="Search products"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          {q && (
            <button type="button" aria-label="Clear" style={{ color: 'var(--mute2)' }} onClick={() => setQ('')}>
              <Icon name="close" style={{ width: 18, height: 18 }} />
            </button>
          )}
        </label>
      </form>

      {!q.trim() ? (
        <div>
          <div className="group-t" style={{ marginTop: 8 }}>Popular searches</div>
          <div className="chips-row" style={{ flexWrap: 'wrap', overflow: 'visible' }}>
            {['Power gel', 'Garbage bags', 'Toilet roll', 'Disinfectant 5 L', 'Hand soap', 'Maxi roll'].map((s) => (
              <button key={s} type="button" className="fchip" onClick={() => setQ(s)}>{s}</button>
            ))}
          </div>
        </div>
      ) : results.length === 0 ? (
        <div className="card empty-state" style={{ marginTop: 16 }}>
          No matches for &ldquo;{q}&rdquo;. Try &ldquo;detergent&rdquo;, &ldquo;tissue&rdquo; or &ldquo;bags&rdquo;.
        </div>
      ) : (
        <>
          <div className="toolbar"><span>{results.length} result{results.length === 1 ? '' : 's'}</span></div>
          <div>
            {results.map((p) => (
              <div className="citem" key={p.handle} style={{ alignItems: 'center' }}>
                <Link href={`/products/${p.handle}`} className="ci-img" style={{ width: 64, height: 64, position: 'relative' }}>
                  <ProductImage src={p.images?.[0]} alt={p.title} sizes="64px" blend />
                </Link>
                <div className="ci-body">
                  <Link href={`/products/${p.handle}`}>
                    <b style={{ fontSize: 14, fontWeight: 600, display: 'block' }}>{p.title}</b>
                  </Link>
                  <span style={{ fontSize: 13, color: 'var(--mute)' }}>{p.brand} · {money(p.price)}</span>
                </div>
                <AddButton product={p} />
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
