'use client';
/* Cart state. Lives in the browser and survives a refresh.
   Swap persist()/hydrate() for your cart API when one exists.
   Prepared by McCollins Media. */
import { createContext, useContext, useEffect, useMemo, useReducer, useCallback, useState } from 'react';
import { site } from '@/lib/site';

const KEY = 'css.cart.v1';
const CartCtx = createContext(null);

function reducer(state, action) {
  switch (action.type) {
    case 'hydrate':
      return action.items;
    case 'add': {
      const { item, qty = 1 } = action;
      const i = state.findIndex((x) => x.id === item.id);
      if (i === -1) return [...state, { ...item, qty }];
      const next = [...state];
      next[i] = { ...next[i], qty: next[i].qty + qty };
      return next;
    }
    case 'setQty': {
      const next = state
        .map((x) => (x.id === action.id ? { ...x, qty: Math.max(0, action.qty) } : x))
        .filter((x) => x.qty > 0);
      return next;
    }
    case 'remove':
      return state.filter((x) => x.id !== action.id);
    case 'clear':
      return [];
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(reducer, []);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) dispatch({ type: 'hydrate', items: JSON.parse(raw) });
    } catch {
      /* private mode, blocked storage — start empty, never crash */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* ignore */
    }
  }, [items, ready]);

  const say = useCallback((msg) => {
    setToast(msg);
    window.clearTimeout(say._t);
    say._t = window.setTimeout(() => setToast(null), 1900);
  }, []);

  const api = useMemo(() => {
    const count = items.reduce((n, x) => n + x.qty, 0);
    const subtotal = items.reduce((n, x) => n + x.qty * x.price, 0);
    const saved = items.reduce((n, x) => n + (x.compareAt ? (x.compareAt - x.price) * x.qty : 0), 0);
    const toFree = Math.max(0, site.freeDeliveryThreshold - subtotal);
    return {
      items,
      ready,
      count,
      subtotal,
      saved,
      toFree,
      freeDelivery: toFree === 0 && subtotal > 0,
      toast,
      say,
      add: (item, qty = 1) => {
        dispatch({ type: 'add', item, qty });
        say(`${item.title} added`);
      },
      setQty: (id, qty) => dispatch({ type: 'setQty', id, qty }),
      remove: (id) => dispatch({ type: 'remove', id }),
      clear: () => dispatch({ type: 'clear' }),
      qtyOf: (id) => items.find((x) => x.id === id)?.qty || 0,
    };
  }, [items, ready, toast, say]);

  return <CartCtx.Provider value={api}>{children}</CartCtx.Provider>;
}

export const useCart = () => {
  const c = useContext(CartCtx);
  if (!c) throw new Error('useCart must be used inside <CartProvider>');
  return c;
};
