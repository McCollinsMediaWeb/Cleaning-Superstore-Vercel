'use client';
/* The portrait offer banner.
   Takes one object from src/data/banners.js and renders it three ways:
     · with artwork        — a background image, scrim and the type on top
     · without artwork     — the concept's gradient with product cut-outs
     · marked placeholder  — when a slot is flagged as awaiting artwork
   Prepared by McCollins Media. */
import Link from 'next/link';
import Image from 'next/image';
import Icon from './Icon';

export default function VerticalBanner({ banner, priority = false, sizes = '(min-width:1000px) 33vw, 82vw' }) {
  const {
    theme = 'yel',
    kicker,
    title,
    body,
    cta,
    href = '#',
    image,
    imageDesktop,
    focal = '50% 40%',
    overlay = 0.3,
    textOn,
    products = [],
    productCard = false,
    placeholder = false,
  } = banner || {};

  const hasArt = Boolean(image);
  const tone = textOn === 'white' ? 'on-white' : textOn === 'ink' ? 'on-ink' : '';
  const cls = ['vb', theme, hasArt ? 'has-art' : '', hasArt ? tone : ''].filter(Boolean).join(' ');

  return (
    <Link className={cls} href={href} style={{ '--scrim': overlay }}>
      {hasArt && (
        <>
          <span className="vb-bg">
            {/* imageDesktop is optional — one art file covers both unless a wider crop is supplied */}
            <Image
              src={image}
              alt=""
              fill
              priority={priority}
              sizes={sizes}
              style={{ objectFit: 'cover', objectPosition: focal }}
            />
            {imageDesktop && (
              <Image
                className="vb-bg-desktop"
                src={imageDesktop}
                alt=""
                fill
                sizes={sizes}
                style={{ objectFit: 'cover', objectPosition: focal }}
              />
            )}
          </span>
          {overlay > 0 && <span className="vb-scrim" />}
        </>
      )}

      {!hasArt && placeholder && (
        <span className="vb-placeholder">
          Banner artwork goes here
          <br />
          1080 × 1560 px
          <br />
          set `image` in src/data/banners.js
        </span>
      )}

      {kicker && <span className="kick">{kicker}</span>}

      {!hasArt && products.length > 0 && (
        <span className="art">
          {productCard ? (
            <span className="imgcard">
              <img src={products[0]} alt="" />
            </span>
          ) : (
            products.map((src) => <img key={src} src={src} alt="" />)
          )}
        </span>
      )}

      <h3 dangerouslySetInnerHTML={{ __html: title }} />
      {body && <p>{body}</p>}
      {cta && (
        <span className="pill">
          {cta} <Icon name="chev" />
        </span>
      )}
    </Link>
  );
}
