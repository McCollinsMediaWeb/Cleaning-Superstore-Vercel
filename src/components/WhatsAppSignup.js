'use client';
import { useState } from 'react';
import { useCart } from '@/context/CartContext';

export default function WhatsAppSignup() {
  const { say } = useCart();
  const [num, setNum] = useState('');
  return (
    <div className="remind">
      <h2>Get offers on WhatsApp</h2>
      <p>Payday deals and restock reminders. Two messages a month, stop any time.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!num.trim()) return;
          say('Thanks, you are on the list');
          setNum('');
        }}
      >
        <input
          className="field"
          type="tel"
          inputMode="tel"
          placeholder="+971 5X XXX XXXX"
          aria-label="Mobile number"
          value={num}
          onChange={(e) => setNum(e.target.value)}
          style={{ background: 'rgba(255,255,255,.7)', borderColor: 'rgba(255,255,255,.9)' }}
        />
        <button className="glass-btn" style={{ marginTop: 12 }} type="submit">Join</button>
      </form>
    </div>
  );
}
