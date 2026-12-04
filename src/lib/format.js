export const money = (n) =>
  `AED ${Number(n || 0).toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const pct = (price, was) =>
  was && was > price ? Math.round(((was - price) / was) * 100) : 0;

/** Litres / units parsed out of a product title, so "per litre" is derived, never typed. */
export function unitSize(title = '') {
  const t = title.toLowerCase();
  const pack = t.match(/pack of (\d+)/);
  const litre = t.match(/(\d+(?:\.\d+)?)\s*(?:l|litre|liter)\b/);
  const kg = t.match(/(\d+(?:\.\d+)?)\s*kg\b/);
  const rolls = t.match(/(\d+)\s*rolls?\b/);
  const n = pack ? parseInt(pack[1], 10) : 1;
  if (litre) return { qty: parseFloat(litre[1]) * n, unit: 'litre' };
  if (kg) return { qty: parseFloat(kg[1]) * n, unit: 'kg' };
  if (rolls) return { qty: parseInt(rolls[1], 10), unit: 'roll' };
  if (pack) return { qty: n, unit: 'pack' };
  return null;
}

export function unitPrice(price, title) {
  const u = unitSize(title);
  if (!u || !u.qty) return null;
  const per = price / u.qty;
  if (!isFinite(per) || per <= 0) return null;
  return `${money(per).replace('AED ', 'AED ')} per ${u.unit}`;
}

export const slug = (s = '') =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
