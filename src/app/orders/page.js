import Link from 'next/link';
import MiniCard from '@/components/MiniCard';
import ReorderButton from '@/components/ReorderButton';
import SiteFooter from '@/components/SiteFooter';
import { getCollection, resolveOrderLineItems } from '@/lib/data';
import { getCustomerOrders, isCustomerAccountConfigured } from '@/lib/customer-account';
import { money } from '@/lib/format';

export const metadata = { title: 'Buy again' };
export const dynamic = 'force-dynamic';

function formatOrderDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('en-AE', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

function statusBadge(fulfillmentStatus, financialStatus) {
  const f = (fulfillmentStatus || '').toUpperCase();
  if (f === 'FULFILLED') return { label: 'Delivered', cls: 'status done' };
  if (f === 'PARTIALLY_FULFILLED' || f === 'IN_PROGRESS') return { label: 'In progress', cls: 'status way' };
  const fin = (financialStatus || '').toUpperCase();
  if (fin === 'REFUNDED' || fin === 'VOIDED') return { label: fin.toLowerCase(), cls: 'status' };
  return { label: 'Processing', cls: 'status way' };
}

export default async function Orders() {
  const configured = isCustomerAccountConfigured();
  const [customer, best] = await Promise.all([
    configured ? getCustomerOrders(10) : Promise.resolve(null),
    getCollection('best-sellers'),
  ]);

  const orders = customer?.orders?.nodes || [];
  const buyAgainItems = customer ? await resolveOrderLineItems(orders) : [];
  const byVariantOrTitle = new Map(
    buyAgainItems.map((item) => [item.variantId || item.title, item])
  );

  return (
    <>
      <h1 className="page-h">Buy again</h1>
      <p className="page-sub">Your regulars, one tap from the cart.</p>

      {customer ? (
        <>
          <section>
            <div className="sec-head">
              <div>
                <h2>Your regulars</h2>
                <p>Items from your previous Cleaning Superstore orders</p>
              </div>
            </div>
            {buyAgainItems.length > 0 ? (
              <div className="grid">
                {buyAgainItems.slice(0, 12).map((p) => (
                  <MiniCard key={p.handle || p.variantId || p.title} product={p} meta={p.meta} />
                ))}
              </div>
            ) : (
              <div className="card" style={{ padding: 18 }}>
                <b style={{ fontSize: 15, display: 'block' }}>No orders yet</b>
                <p style={{ margin: '6px 0 12px', fontSize: 14, color: 'var(--mute)' }}>
                  Once you place your first order, every item you buy will appear here for one-tap reordering.
                </p>
                <Link className="btn dark" href="/categories" style={{ maxWidth: 220 }}>Browse catalogue</Link>
              </div>
            )}
          </section>

          {orders.length > 0 && (
            <section>
              <div className="sec-head"><div><h2>Order history</h2></div></div>
              <div style={{ display: 'grid', gap: 12 }}>
                {orders.map((order) => {
                  const badge = statusBadge(order.fulfillmentStatus, order.financialStatus);
                  const lines = order.lineItems?.nodes || [];
                  const reorderPayload = lines.map((li) => {
                    const resolved = byVariantOrTitle.get(li.variantId || li.title);
                    return {
                      handle: resolved?.handle || null,
                      title: li.title,
                      price: resolved?.price ?? Number(li.price?.amount || 0),
                      compareAt: resolved?.compareAt || null,
                      image: resolved?.images?.[0] || li.image?.url || null,
                      variantId: li.variantId || resolved?.variantId || null,
                      quantity: li.quantity || 1,
                    };
                  });

                  return (
                    <article className="card" key={order.id} style={{ padding: 16 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                        <div>
                          <b style={{ fontSize: 16 }}>{order.name}</b>
                          <div style={{ fontSize: 13, color: 'var(--mute)', marginTop: 2 }}>
                            {formatOrderDate(order.processedAt)} · {lines.length} item{lines.length === 1 ? '' : 's'}
                          </div>
                        </div>
                        <span className={badge.cls}>{badge.label}</span>
                      </div>

                      <ul style={{ listStyle: 'none', padding: 0, margin: '12px 0', display: 'grid', gap: 6, fontSize: 13.5, color: 'var(--ink2)' }}>
                        {lines.slice(0, 4).map((li) => (
                          <li key={li.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                            <span>{li.quantity} × {li.title}</span>
                            <span style={{ color: 'var(--mute)', whiteSpace: 'nowrap' }}>
                              {money(Number(li.price?.amount || 0) * (li.quantity || 1))}
                            </span>
                          </li>
                        ))}
                        {lines.length > 4 && (
                          <li style={{ color: 'var(--mute)', fontSize: 12.5 }}>+{lines.length - 4} more item(s)</li>
                        )}
                      </ul>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, borderTop: '1px solid var(--line)', paddingTop: 12 }}>
                        <div>
                          <div style={{ fontSize: 12, color: 'var(--mute)' }}>Total</div>
                          <b style={{ fontSize: 16 }}>{money(order.totalPrice?.amount)}</b>
                        </div>
                        <div style={{ minWidth: 150 }}>
                          <ReorderButton items={reorderPayload} orderName={order.name} />
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </>
      ) : (
        <div className="card" style={{ padding: 18, marginTop: 14 }}>
          <b style={{ fontSize: 15, display: 'block' }}>Sign in to see your order history</b>
          <p style={{ margin: '6px 0 12px', fontSize: 14, color: 'var(--mute)' }}>
            Once a customer is signed in, this list is their own reorder list. Until then it shows what UAE homes reorder most.
          </p>
          {configured ? (
            <a className="btn dark" href="/api/auth/login?returnTo=/orders" style={{ maxWidth: 220 }}>Sign in</a>
          ) : (
            <Link className="btn dark" href="/account" style={{ maxWidth: 220 }}>Sign in</Link>
          )}
        </div>
      )}

      {(!customer || buyAgainItems.length === 0) && (
        <section>
          <div className="sec-head"><div><h2>Most reordered</h2></div></div>
          <div className="grid">
            {(best?.products || []).slice(0, 12).map((p) => <MiniCard key={p.handle} product={p} />)}
          </div>
        </section>
      )}
      <SiteFooter />
    </>
  );
}
