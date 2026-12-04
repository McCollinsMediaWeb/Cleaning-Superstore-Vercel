'use client';
/* Collection grid with filters and sort, as in the concept.
   Prepared by McCollins Media. */
import { useMemo, useState } from 'react';
import ProductCard from './ProductCard';
import Icon from './Icon';

const SORTS = [
  ['value', 'Best value'],
  ['low', 'Price: low to high'],
  ['high', 'Price: high to low'],
  ['save', 'Biggest saving'],
];

export default function CollectionBrowser({ products = [] }) {
  const [sort, setSort] = useState('value');
  const [brand, setBrand] = useState(null);
  const [band, setBand] = useState(null);
  const [onlyDeals, setOnlyDeals] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [showSort, setShowSort] = useState(false);

  const brands = useMemo(() => {
    const m = new Map();
    products.forEach((p) => p.brand && m.set(p.brand, (m.get(p.brand) || 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([n]) => n);
  }, [products]);

  const BANDS = [['u25', 'Under AED 25', (p) => p.price < 25],
                 ['25-75', 'AED 25 – 75', (p) => p.price >= 25 && p.price <= 75],
                 ['o75', 'Over AED 75', (p) => p.price > 75]];

  const list = useMemo(() => {
    let out = [...products];
    if (brand) out = out.filter((p) => p.brand === brand);
    if (band) out = out.filter(BANDS.find((b) => b[0] === band)[2]);
    if (onlyDeals) out = out.filter((p) => p.compareAt && p.compareAt > p.price);
    const save = (p) => (p.compareAt ? p.compareAt - p.price : 0);
    if (sort === 'low') out.sort((a, b) => a.price - b.price);
    if (sort === 'high') out.sort((a, b) => b.price - a.price);
    if (sort === 'save') out.sort((a, b) => save(b) - save(a));
    return out;
  }, [products, brand, band, onlyDeals, sort]);

  const activeCount = (brand ? 1 : 0) + (band ? 1 : 0) + (onlyDeals ? 1 : 0);

  return (
    <>
      <div className="stickybar">
        <div className="chips-row">
          <button type="button" className={`fchip${onlyDeals ? ' on' : ''}`} onClick={() => setOnlyDeals((v) => !v)}>On offer</button>
          {BANDS.map(([k, label]) => (
            <button key={k} type="button" className={`fchip${band === k ? ' on' : ''}`} onClick={() => setBand(band === k ? null : k)}>{label}</button>
          ))}
          {brands.map((b) => (
            <button key={b} type="button" className={`fchip${brand === b ? ' on' : ''}`} onClick={() => setBrand(brand === b ? null : b)}>{b}</button>
          ))}
        </div>
      </div>

      <div className="toolbar">
        <span>{list.length} product{list.length === 1 ? '' : 's'}</span>
        <span style={{ display: 'flex', gap: 8 }}>
          <button type="button" onClick={() => setShowFilter(true)}>
            <Icon name="filter" />Filter
            {activeCount > 0 && <b style={{ background: 'var(--yel)', borderRadius: 8, padding: '0 6px', fontSize: 12 }}>{activeCount}</b>}
          </button>
          <button type="button" onClick={() => setShowSort(true)}>
            <Icon name="sort" /><span>{SORTS.find((s) => s[0] === sort)[1]}</span>
          </button>
        </span>
      </div>

      {list.length > 0 ? (
        <div className="grid">
          {list.map((p, i) => <ProductCard key={p.handle} product={p} priority={i < 3} />)}
        </div>
      ) : (
        <div className="card empty-state">Nothing matches. Clear a filter to see more.</div>
      )}

      <div className={`modal fsheet${showFilter ? ' show' : ''}`} role="dialog" aria-modal="true" aria-label="Filters">
        <div className="panel">
          <div className="grab" />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: 20 }}>Filter</h2>
            <button type="button" className="link" onClick={() => { setBrand(null); setBand(null); setOnlyDeals(false); }}>Clear all</button>
          </div>
          <div className="fgroup">
            <b>Price</b>
            <div className="fopts">
              {BANDS.map(([k, label]) => (
                <button key={k} type="button" className={`fopt${band === k ? ' on' : ''}`} onClick={() => setBand(band === k ? null : k)}>{label}</button>
              ))}
            </div>
          </div>
          <div className="fgroup">
            <b>Brand</b>
            <div className="fopts">
              {brands.map((b) => (
                <button key={b} type="button" className={`fopt${brand === b ? ' on' : ''}`} onClick={() => setBrand(brand === b ? null : b)}>{b}</button>
              ))}
            </div>
          </div>
          <div className="ffoot">
            <button type="button" className="btn ghost" onClick={() => setShowFilter(false)}>Close</button>
            <button type="button" className="btn dark" onClick={() => setShowFilter(false)}>Show {list.length} results</button>
          </div>
        </div>
      </div>

      <div className={`modal${showSort ? ' show' : ''}`} role="dialog" aria-modal="true" aria-label="Sort">
        <div className="panel">
          <div className="grab" />
          <h2 style={{ margin: '0 0 6px', fontSize: 20 }}>Sort by</h2>
          {SORTS.map(([k, label]) => (
            <button key={k} type="button" className="sheet-row" style={{ width: '100%' }} onClick={() => { setSort(k); setShowSort(false); }}>
              <span>{label}</span>
              {sort === k && <Icon name="check" style={{ marginLeft: 'auto', width: 18, height: 18 }} />}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
