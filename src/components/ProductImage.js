'use client';
/* One place that knows how product photography is loaded.
   Remote CDN files go through next/image; bundled /img files are local.
   Prepared by McCollins Media. */
import Image from 'next/image';

export default function ProductImage({ src, alt = '', sizes = '(min-width:1000px) 220px, 45vw', priority = false, blend = false }) {
  if (!src) return <span className="skeleton" style={{ width: '100%', height: '100%' }} />;
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      style={{ objectFit: 'contain', mixBlendMode: blend ? 'multiply' : 'normal', padding: '6%' }}
    />
  );
}
