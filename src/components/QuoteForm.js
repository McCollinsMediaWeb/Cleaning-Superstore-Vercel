'use client';
import { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { wa } from '@/lib/site';

export default function QuoteForm() {
  const { say } = useCart();
  const [sent, setSent] = useState(false);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const text = `Trade quote request\nName: ${f.get('name')}\nCompany: ${f.get('company')}\nMobile: ${f.get('mobile')}\nType: ${f.get('type')}\nNeeds: ${f.get('needs')}`;
        /* Hand off to WhatsApp today; point this at your CRM endpoint when you have one. */
        window.open(wa(text), '_blank', 'noopener');
        say('Quote request opened in WhatsApp');
        setSent(true);
        e.currentTarget.reset();
      }}
    >
      <label className="lab" htmlFor="name">Your name</label>
      <input className="field" id="name" name="name" required autoComplete="name" />
      <label className="lab" htmlFor="company">Company</label>
      <input className="field" id="company" name="company" autoComplete="organization" />
      <label className="lab" htmlFor="mobile">Mobile number</label>
      <input className="field" id="mobile" name="mobile" type="tel" inputMode="tel" placeholder="+971" required autoComplete="tel" />
      <label className="lab" htmlFor="type">Type of business</label>
      <select className="field" id="type" name="type" defaultValue="Office">
        {['Office', 'Factory or warehouse', 'Villa or residential building', 'Restaurant or café', 'Clinic', 'Facility management', 'Reseller', 'Other'].map((o) => <option key={o}>{o}</option>)}
      </select>
      <label className="lab" htmlFor="needs">What do you need?</label>
      <textarea className="field" id="needs" name="needs" placeholder="Products and monthly quantities, or send your list on WhatsApp" />
      <button className="btn dark" style={{ marginTop: 16 }} type="submit">Send request</button>
      {sent && <p style={{ fontSize: 13, color: 'var(--mute)', marginTop: 10 }}>Thanks — we reply within working hours.</p>}
    </form>
  );
}
