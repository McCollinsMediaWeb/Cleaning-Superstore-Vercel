import Link from 'next/link';
import SiteFooter from '@/components/SiteFooter';
import Icon from '@/components/Icon';
import { getCustomerProfile, isCustomerAccountConfigured } from '@/lib/customer-account';

export const metadata = { title: 'Account' };
export const dynamic = 'force-dynamic';

const groups = [
  ['Shopping', [
    ['heart', 'Wishlist', '', '/account'],
    ['doc', 'Saved lists', 'Monthly, Villa', '/account'],
    ['bell', 'Restock reminders', '', '/account'],
    ['pin', 'Addresses', 'Home, Office', '/account'],
    ['card', 'Payment methods', '', '/account'],
  ]],
  ['Business', [
    ['factory', 'Trade account', 'Apply', '/business'],
    ['doc', 'VAT invoices', 'Download', '/business'],
  ]],
  ['Help', [
    ['chat', 'WhatsApp support', 'Replies in minutes', '/pages/contact'],
    ['truck', 'Delivery and returns', '', '/pages/delivery'],
  ]],
];

const AUTH_MESSAGES = {
  'not-configured': 'Shopify Customer Account credentials are not configured yet.',
  'discovery-failed': 'Could not reach Shopify sign-in endpoints. Try again in a moment.',
  'invalid-state': 'Sign-in session expired. Please try again.',
  'missing-code': 'Sign-in was cancelled or incomplete.',
  'token-exchange-failed': 'Could not complete sign-in with Shopify. Please try again.',
};

function initialsFor(customer) {
  const f = customer?.firstName?.[0] || '';
  const l = customer?.lastName?.[0] || '';
  if (f || l) return `${f}${l}`.toUpperCase();
  const email = customer?.emailAddress?.emailAddress || '';
  return email ? email[0].toUpperCase() : 'CS';
}

export default async function Account({ searchParams }) {
  const sp = await searchParams;
  const authError = sp?.auth_error ? String(sp.auth_error) : '';
  const configured = isCustomerAccountConfigured();
  const customer = configured ? await getCustomerProfile() : null;

  const fullName = customer
    ? customer.displayName || [customer.firstName, customer.lastName].filter(Boolean).join(' ') || 'Your account'
    : 'Your account';
  const contact = customer?.emailAddress?.emailAddress || customer?.phoneNumber?.phoneNumber || '';

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 20 }}>
        <span className="avatar" style={{ width: 60, height: 60, fontSize: 22 }}>
          {customer ? initialsFor(customer) : 'CS'}
        </span>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, letterSpacing: '-.5px' }}>{fullName}</h1>
          <div style={{ fontSize: 14, color: 'var(--mute)' }}>
            {customer ? contact || 'Signed in with Shopify' : 'Sign in to see orders and reorder in one tap'}
          </div>
        </div>
      </div>

      {authError && (
        <div className="card" style={{ padding: 14, marginTop: 14, border: '1px solid #f2c9c9', background: '#fff8f8' }}>
          <b style={{ fontSize: 14, display: 'block' }}>Could not sign in</b>
          <span style={{ fontSize: 13, color: 'var(--mute)' }}>
            {AUTH_MESSAGES[authError] || 'Sign-in did not complete. Please try again.'}
          </span>
        </div>
      )}

      {customer ? (
        <div className="card" style={{ padding: 18, marginTop: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <div>
              <b style={{ fontSize: 16, display: 'block' }}>Signed in</b>
              <p style={{ margin: '4px 0 0', fontSize: 14, color: 'var(--mute)' }}>
                Your order history and one-tap reorder list are ready.
              </p>
            </div>
            <span className="status done">Active</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 14 }}>
            <Link className="btn dark" href="/orders">View orders</Link>
            <a className="btn ghost" href="/api/auth/logout">Sign out</a>
          </div>
        </div>
      ) : (
        <div className="card" style={{ padding: 18, marginTop: 16 }}>
          <b style={{ fontSize: 16, display: 'block' }}>Sign in</b>
          {configured ? (
            <>
              <p style={{ margin: '6px 0 14px', fontSize: 14, color: 'var(--mute)' }}>
                Sign in with a one-time code sent to your email or phone on Shopify&apos;s secure login page.
              </p>
              <a className="btn dark" href="/api/auth/login">Continue with Shopify</a>
            </>
          ) : (
            <>
              <p style={{ margin: '6px 0 12px', fontSize: 14, color: 'var(--mute)' }}>
                Connect Shopify Customer Account API credentials (<code>NEXT_PUBLIC_CUSTOMER_ACCOUNT_CLIENT_ID</code> and{' '}
                <code>NEXT_PUBLIC_CUSTOMER_ACCOUNT_SHOP_ID</code>) to enable passwordless sign-in.
              </p>
              <button className="btn dark" style={{ opacity: 0.55, cursor: 'not-allowed' }} type="button" disabled>
                Sign in unavailable until configured
              </button>
            </>
          )}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginTop: 12 }}>
        <Link className="qa" href="/orders"><span className="ic"><Icon name="doc" /></span>Orders</Link>
        <Link className="qa hl" href="/orders"><span className="ic"><Icon name="repeat" /></span>Buy again</Link>
        <Link className="qa" href="/business"><span className="ic"><Icon name="factory" /></span>Business</Link>
      </div>

      {groups.map(([title, rows]) => (
        <div key={title}>
          <div className="group-t">{title}</div>
          <div className="card">
            {rows.map(([icon, label, sub, href]) => (
              <Link className="list-row" href={href} key={label}>
                <span className="li"><Icon name={icon} /></span>
                {label}
                <span className="sub">{sub}<Icon name="chev" /></span>
              </Link>
            ))}
          </div>
        </div>
      ))}
      <SiteFooter />
    </>
  );
}
