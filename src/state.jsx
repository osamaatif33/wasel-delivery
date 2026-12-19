import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { dict } from './i18n';
import { api, getToken, setToken } from './api';

const AppContext = createContext(null);

const emptyCart = { storeId: null, storeName: '', storeNameEn: '', items: [] };

export function AppProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('wasel_lang') || 'ar');
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('wasel_cart') || 'null') || emptyCart;
    } catch {
      return emptyCart;
    }
  });

  const t = useCallback((key) => (dict[lang] && dict[lang][key]) || key, [lang]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('wasel_lang', lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('wasel_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    let alive = true;
    if (!getToken()) {
      setReady(true);
      return;
    }
    api('/auth/me')
      .then((data) => alive && setUser(data.user))
      .catch(() => setToken(''))
      .finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);

  const login = useCallback(async (phone, password) => {
    const data = await api('/auth/login', { method: 'POST', body: { phone, password } });
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    setToken('');
    setUser(null);
  }, []);

  const addToCart = useCallback((product, store) => {
    setCart((current) => {
      const sameStore = current.storeId === store.id;
      const items = sameStore ? [...current.items] : [];
      const index = items.findIndex((item) => item.productId === product.id);
      if (index >= 0) items[index] = { ...items[index], qty: items[index].qty + 1 };
      else items.push({ productId: product.id, name: product.name, nameEn: product.nameEn, price: product.price, image: product.image, qty: 1 });
      return { storeId: store.id, storeName: store.name, storeNameEn: store.nameEn, items };
    });
  }, []);

  const setQty = useCallback((productId, qty) => {
    setCart((current) => {
      const items = current.items
        .map((item) => (item.productId === productId ? { ...item, qty } : item))
        .filter((item) => item.qty > 0);
      return { ...current, items, storeId: items.length ? current.storeId : null };
    });
  }, []);

  const clearCart = useCallback(() => setCart(emptyCart), []);

  const cartCount = cart.items.reduce((sum, item) => sum + item.qty, 0);
  const cartTotal = cart.items.reduce((sum, item) => sum + item.qty * item.price, 0);

  const value = useMemo(
    () => ({ lang, setLang, t, user, setUser, ready, login, logout, cart, addToCart, setQty, clearCart, cartCount, cartTotal }),
    [lang, setLang, t, user, ready, login, logout, cart, addToCart, setQty, clearCart, cartCount, cartTotal],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
}
