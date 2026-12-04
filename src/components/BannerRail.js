'use client';
/* Snap rail of portrait banners, with the concept's dot indicator.
   Three across on desktop, swipeable on mobile. Prepared by McCollins Media. */
import { useEffect, useRef, useState } from 'react';
import VerticalBanner from './VerticalBanner';

export default function BannerRail({ banners = [] }) {
  const railRef = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const cards = [...el.children];
        if (!cards.length) return;
        const mid = el.scrollLeft + el.clientWidth / 2;
        let best = 0;
        let bestD = Infinity;
        cards.forEach((c, i) => {
          const cMid = c.offsetLeft + c.offsetWidth / 2;
          const d = Math.abs(cMid - mid);
          if (d < bestD) {
            bestD = d;
            best = i;
          }
        });
        setActive(best);
      });
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      el.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const go = (i) => {
    const el = railRef.current;
    const card = el?.children?.[i];
    if (card) el.scrollTo({ left: card.offsetLeft - 16, behavior: 'smooth' });
  };

  if (!banners.length) return null;

  return (
    <section aria-label="Offers">
      <div className="rail" ref={railRef}>
        {banners.map((b, i) => (
          <VerticalBanner key={b.id} banner={b} priority={i === 0} />
        ))}
      </div>
      <div className="dots">
        {banners.map((b, i) => (
          <button
            key={b.id}
            type="button"
            onClick={() => go(i)}
            aria-label={`Go to ${b.title}`}
            style={{ padding: 0, border: 0, background: 'none' }}
          >
            <i className={i === active ? 'on' : undefined} />
          </button>
        ))}
      </div>
    </section>
  );
}
