import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useApp } from '../state';
import { api, money, timeAgo, clock } from '../api';
import { useFetch, useOrderFeed } from '../hooks';
import { Icon, StatusBadge, Money, Spinner, EmptyState, QtyStepper } from '../components/ui';
import MapView from '../components/MapView';

const CATEGORIES = [
  { id: 'all', icon: '🛍️' },
  { id: 'food', icon: '🍔' },
  { id: 'pharmacy', icon: '💊' },
  { id: 'grocery', icon: '🛒' },
  { id: 'drinks', icon: '🥤' },
];

const ACTIVE = ['pending', 'accepted', 'preparing', 'ready', 'picked', 'on_the_way'];

function StoreCard({ store }) {
  const { t, lang } = useApp();
  return (
    <Link to={`/store/${store.id}`} className="store-card">
      <div className="store-cover">
        <img src={store.image} alt={lang === 'ar' ? store.name : store.nameEn} loading="lazy" />
        <span className={`store-open ${store.isOpen ? 'on' : 'off'}`}>{store.isOpen ? t('open') : t('closed')}</span>
        <span className="store-logo">{store.logo}</span>
      </div>
      <div className="store-body">
        <strong className="store-name">{lang === 'ar' ? store.name : store.nameEn}</strong>
        <div className="store-meta">
          <span className="meta-star">
            <Icon name="star" size={13} /> {store.rating}
          </span>
          <span>
            <Icon name="clock" size={13} /> {store.eta} {t('eta')}
          </span>
          <span>
            <Icon name="scooter" size={13} /> {money(store.deliveryFee, lang)}
          </span>
        </div>
      </div>
    </Link>
  );
}

export function Home() {
  const { t, lang, user, addToCart } = useApp();
  const navigate = useNavigate();
  const { data: storeData } = useFetch('/stores');
  const { data: productData } = useFetch('/products');
  const { data: orderData, reload } = useFetch('/orders', { poll: 20000 });
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');

  useOrderFeed(() => reload());

  const stores = storeData?.stores || [];
  const products = productData?.products || [];
  const orders = orderData?.orders || [];
  const active = orders.find((order) => ACTIVE.includes(order.status));

  const filtered = useMemo(() => {
    return stores.filter((store) => {
      const inCategory = category === 'all' || store.category === category;
      const text = `${store.name} ${store.nameEn}`.toLowerCase();
      return inCategory && (!query || text.includes(query.toLowerCase()));
    });
  }, [stores, category, query]);

  const popular = useMemo(() => {
    const ids = ['p_burger', 'p_koshary', 'p_chicken_grill', 'p_mango', 'p_vitc', 'p_apple'];
    return ids.map((id) => products.find((product) => product.id === id)).filter(Boolean);
  }, [products]);

  return (
    <div className="home">
      <div className="addr-row">
        <div className="addr">
          <span className="addr-icon">
            <Icon name="pin" size={17} />
          </span>
          <div>
            <span className="muted small">{t('deliverTo')}</span>
            <strong>{lang === 'ar' ? user.address : user.addressEn || user.address}</strong>
          </div>
        </div>
        <button type="button" className="ghost-link" onClick={() => navigate('/account')}>
          {t('changeAddress')}
        </button>
      </div>

      <div className="searchbar">
        <Icon name="search" size={18} />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('search')} />
      </div>

      <div className="cats">
        {CATEGORIES.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`cat ${category === item.id ? 'active' : ''}`}
            onClick={() => setCategory(item.id)}
          >
            <span className="cat-emoji">{item.icon}</span>
            <span>{t(item.id)}</span>
          </button>
        ))}
      </div>

      <div className="promo">
        <div className="promo-text">
          <span className="promo-tag">WASEL</span>
          <strong>{t('promoTitle')}</strong>
          <span>{t('promoSub')}</span>
        </div>
        <div className="promo-art">🛵</div>
      </div>

      {active && (
        <Link to={`/orders/${active.id}`} className="active-order">
          <div className="active-order-map">
            <MapView progress={active.status === 'on_the_way' ? 0.78 : 0.4} height={120} showCourier={active.status === 'on_the_way'} />
          </div>
          <div className="active-order-body">
            <span className="muted small">{t('activeOrder')} · {active.code}</span>
            <strong>{lang === 'ar' ? active.store?.name : active.store?.nameEn}</strong>
            <div className="active-order-foot">
              <StatusBadge status={active.status} />
              <span className="track-cta">
                {t('trackOrder')} <Icon name="arrowLeft" size={15} />
              </span>
            </div>
          </div>
        </Link>
      )}

      <section className="section">
        <div className="sec-head">
          <h2>{t('nearby')}</h2>
          <span className="muted small">{filtered.length} {t('stores')}</span>
        </div>
        <div className="store-row">
          {filtered.map((store) => (
            <StoreCard key={store.id} store={store} />
          ))}
        </div>
      </section>

      <section className="section">
        <div className="sec-head">
          <h2>{t('popular')}</h2>
        </div>
        <div className="product-grid">
          {popular.map((product) => {
            const store = stores.find((item) => item.id === product.storeId);
            return (
              <div key={product.id} className="product-card">
                <div className="product-img">
                  <img src={product.image} alt={product.name} loading="lazy" />
                </div>
                <div className="product-body">
                  <strong>{lang === 'ar' ? product.name : product.nameEn}</strong>
                  <span className="muted small">{lang === 'ar' ? store?.name : store?.nameEn}</span>
                  <div className="product-foot">
                    <Money value={product.price} className="price" />
                    <button type="button" className="add-btn" onClick={() => store && addToCart(product, store)} aria-label={t('addToCart')}>
                      <Icon name="plus" size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export function StorePage() {
  const { id } = useParams();
  const { t, lang, cart, addToCart, setQty } = useApp();
  const navigate = useNavigate();
  const { data, loading } = useFetch(`/stores/${id}`);

  if (loading || !data) return <Spinner />;
  const { store, products } = data;
  const inCart = (productId) => cart.items.find((item) => item.productId === productId);

  return (
    <div className="store-page">
      <div className="store-hero">
        <img src={store.image} alt={store.name} />
        <div className="hero-shade" />
        <button type="button" className="round-btn hero-back" onClick={() => navigate(-1)} aria-label={t('back')}>
          <Icon name="arrow" size={18} />
        </button>
        <div className="hero-info">
          <span className="hero-logo">{store.logo}</span>
          <div>
            <h1>{lang === 'ar' ? store.name : store.nameEn}</h1>
            <div className="hero-meta">
              <span><Icon name="star" size={13} /> {store.rating} ({store.reviews})</span>
              <span><Icon name="clock" size={13} /> {store.eta} {t('eta')}</span>
              <span><Icon name="scooter" size={13} /> {money(store.deliveryFee, lang)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="menu-head">
        <h2>{t('menu')}</h2>
        <span className="muted small">{t('minOrder')} {money(store.minOrder, lang)}</span>
      </div>

      <div className="menu-list">
        {products.map((product) => {
          const line = inCart(product.id);
          return (
            <div key={product.id} className="menu-item">
              <img src={product.image} alt={product.name} loading="lazy" />
              <div className="menu-info">
                <strong>{lang === 'ar' ? product.name : product.nameEn}</strong>
                <p className="muted small">{lang === 'ar' ? product.desc : product.descEn}</p>
                <div className="menu-foot">
                  <Money value={product.price} className="price" />
                  {line ? (
                    <QtyStepper qty={line.qty} onChange={(qty) => setQty(product.id, qty)} />
                  ) : (
                    <button type="button" className="add-btn" onClick={() => addToCart(product, store)}>
                      <Icon name="plus" size={16} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {cart.items.length > 0 && (
        <div className="cart-bar">
          <button type="button" className="btn btn-primary btn-block cart-bar-btn" onClick={() => navigate('/cart')}>
            <span className="cart-bar-count">{cart.items.reduce((sum, item) => sum + item.qty, 0)}</span>
            {t('cart')}
            <Money value={cart.items.reduce((sum, item) => sum + item.qty * item.price, 0)} />
          </button>
        </div>
      )}
    </div>
  );
}

export function CartPage() {
  const { t, lang, cart, setQty, clearCart } = useApp();
  const navigate = useNavigate();
  const subtotal = cart.items.reduce((sum, item) => sum + item.qty * item.price, 0);
  const delivery = cart.items.length ? 15 : 0;

  if (!cart.items.length) {
    return (
      <EmptyState
        icon="cart"
        title={t('cartEmpty')}
        sub={t('tagline')}
        action={
          <button type="button" className="btn btn-primary" onClick={() => navigate('/')}>
            {t('startShopping')}
          </button>
        }
      />
    );
  }

  return (
    <div className="cart-page">
      <h1 className="page-title">{t('cart')}</h1>
      <p className="muted">{t('yourOrderFrom')} <strong>{lang === 'ar' ? cart.storeName : cart.storeNameEn}</strong></p>

      <div className="cart-list">
        {cart.items.map((item) => (
          <div key={item.productId} className="cart-item">
            <img src={item.image} alt={item.name} />
            <div className="cart-info">
              <strong>{lang === 'ar' ? item.name : item.nameEn}</strong>
              <Money value={item.price} className="price" />
            </div>
            <QtyStepper qty={item.qty} onChange={(qty) => setQty(item.productId, qty)} />
          </div>
        ))}
      </div>

      <div className="summary">
        <div><span>{t('subtotal')}</span><Money value={subtotal} /></div>
        <div><span>{t('delivery')}</span><Money value={delivery} /></div>
        <div className="summary-total"><span>{t('total')}</span><Money value={subtotal + delivery} /></div>
      </div>

      <div className="cart-actions">
        <button type="button" className="btn btn-ghost" onClick={clearCart}>{t('clearCart')}</button>
        <button type="button" className="btn btn-primary" onClick={() => navigate('/checkout')}>{t('checkout')}</button>
      </div>
    </div>
  );
}

export function CheckoutPage() {
  const { t, lang, user, cart, clearCart } = useApp();
  const navigate = useNavigate();
  const [address, setAddress] = useState(lang === 'ar' ? user.address || '' : user.addressEn || user.address || '');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const subtotal = cart.items.reduce((sum, item) => sum + item.qty * item.price, 0);
  const delivery = cart.items.length ? 15 : 0;

  if (!cart.items.length) {
    return <EmptyState icon="cart" title={t('cartEmpty')} action={<Link className="btn btn-primary" to="/">{t('startShopping')}</Link>} />;
  }

  async function placeOrder() {
    setBusy(true);
    setError('');
    try {
      const result = await api('/orders', {
        method: 'POST',
        body: {
          storeId: cart.storeId,
          items: cart.items.map((item) => ({ productId: item.productId, qty: item.qty })),
          address,
          paymentMethod,
          note,
        },
      });
      clearCart();
      navigate(`/orders/${result.order.id}?new=1`);
    } catch (err) {
      setError(t('wrongCredentials'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="checkout">
      <h1 className="page-title">{t('checkout')}</h1>

      <div className="panel">
        <label className="field">
          <span><Icon name="pin" size={15} /> {t('address')}</span>
          <textarea rows={2} value={address} onChange={(event) => setAddress(event.target.value)} />
        </label>
      </div>

      <div className="panel">
        <span className="panel-label">{t('payment')}</span>
        <div className="pay-options">
          <button type="button" className={`pay-option ${paymentMethod === 'cash' ? 'active' : ''}`} onClick={() => setPaymentMethod('cash')}>
            <span className="pay-icon">💵</span>
            <span>{t('cash')}</span>
            <span className="radio" />
          </button>
          <button type="button" className={`pay-option ${paymentMethod === 'card' ? 'active' : ''}`} onClick={() => setPaymentMethod('card')}>
            <span className="pay-icon">💳</span>
            <span>{t('card')}</span>
            <span className="radio" />
          </button>
        </div>
      </div>

      <div className="panel">
        <label className="field">
          <span>{t('note')} <span className="muted small">({t('optional')})</span></span>
          <input value={note} onChange={(event) => setNote(event.target.value)} placeholder={t('note')} />
        </label>
      </div>

      <div className="summary">
        <div><span>{t('subtotal')}</span><Money value={subtotal} /></div>
        <div><span>{t('delivery')}</span><Money value={delivery} /></div>
        <div className="summary-total"><span>{t('total')}</span><Money value={subtotal + delivery} /></div>
      </div>

      {error && <p className="form-error">{error}</p>}

      <button type="button" className="btn btn-primary btn-block" onClick={placeOrder} disabled={busy}>
        {busy ? t('loading') : `${t('placeOrder')} · ${money(subtotal + delivery, lang)}`}
      </button>
    </div>
  );
}

export function OrdersPage() {
  const { t, lang } = useApp();
  const navigate = useNavigate();
  const { data, reload } = useFetch('/orders', { poll: 20000 });
  const [filter, setFilter] = useState('all');
  useOrderFeed(() => reload());

  const orders = data?.orders || [];
  const filtered = orders.filter((order) => {
    if (filter === 'active') return ACTIVE.includes(order.status);
    if (filter === 'done') return order.status === 'delivered';
    return true;
  });

  return (
    <div className="orders-page">
      <h1 className="page-title">{t('orders')}</h1>
      <div className="segmented">
        {[
          { value: 'all', label: t('all') },
          { value: 'active', label: t('activeOrders') },
          { value: 'done', label: t('delivered') },
        ].map((option) => (
          <button key={option.value} type="button" className={filter === option.value ? 'active' : ''} onClick={() => setFilter(option.value)}>
            {option.label}
          </button>
        ))}
      </div>

      {!filtered.length && <EmptyState icon="receipt" title={t('noOrders')} />}

      <div className="order-list">
        {filtered.map((order) => (
          <button key={order.id} type="button" className="order-row" onClick={() => navigate(`/orders/${order.id}`)}>
            <img src={order.store?.image} alt={order.store?.name} />
            <div className="order-row-body">
              <div className="order-row-top">
                <strong>{lang === 'ar' ? order.store?.name : order.store?.nameEn}</strong>
                <Money value={order.total} />
              </div>
              <span className="muted small">
                {order.code} · {timeAgo(order.createdAt, lang)} · {order.items.length} {t('itemsCount')}
              </span>
              <StatusBadge status={order.status} />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

const PROGRESS = { pending: 0.06, accepted: 0.2, preparing: 0.34, ready: 0.48, picked: 0.62, on_the_way: 0.7, delivered: 1 };
const STEPS = ['pending', 'accepted', 'preparing', 'ready', 'picked', 'on_the_way', 'delivered'];

export function TrackPage() {
  const { id } = useParams();
  const { t, lang } = useApp();
  const [params] = useSearchParams();
  const { data, reload } = useFetch(`/orders/${id}`, { poll: 8000 });
  const [progress, setProgress] = useState(null);
  useOrderFeed((order) => {
    if (order.id === id) reload();
  });

  const order = data?.order;
  const status = order?.status;

  useEffect(() => {
    if (!order) return undefined;
    const base = PROGRESS[status] ?? 0;
    setProgress(base);
    if (status !== 'on_the_way') return undefined;
    const timer = setInterval(() => {
      setProgress((current) => (current == null ? base : Math.min(0.96, current + 0.004)));
    }, 500);
    return () => clearInterval(timer);
  }, [order?.id, status]);

  if (!order) return <Spinner />;

  const currentIndex = STEPS.indexOf(status);
  const eta = status === 'delivered' ? 0 : Math.max(4, Math.round((1 - (progress || 0)) * 34));

  return (
    <div className="track">
      {params.get('new') === '1' && <div className="toast">{t('orderPlaced')} ✅</div>}

      <div className="track-map">
        <MapView progress={progress ?? 0} height={250} showCourier={currentIndex >= 4} />
        <div className="track-eta">
          <span className="muted small">{status === 'delivered' ? t('delivered') : t('arrivingIn')}</span>
          <strong>{status === 'delivered' ? '🎉' : `${eta} ${t('minutes')}`}</strong>
        </div>
        <div className="track-code">
          <span>{t('orderNumber')}</span>
          <strong>{order.code}</strong>
        </div>
      </div>

      <div className="track-head">
        <div>
          <h1>{lang === 'ar' ? order.store?.name : order.store?.nameEn}</h1>
          <span className="muted small">{order.items.length} {t('itemsCount')} · {clock(order.createdAt, lang)}</span>
        </div>
        <StatusBadge status={status} />
      </div>

      {order.courier && (
        <div className="courier-card">
          <span className="courier-avatar">🛵</span>
          <div className="courier-info">
            <span className="muted small">{t('courier')}</span>
            <strong>{lang === 'ar' ? order.courier.name : order.courier.nameEn}</strong>
            <span className="muted small">
              <Icon name="star" size={12} /> {order.courier.rating} · {lang === 'ar' ? order.courier.vehicle : order.courier.vehicleEn}
            </span>
          </div>
          <a className="btn btn-ghost btn-sm" href={`tel:${order.courier.phone}`}>
            <Icon name="phone" size={15} /> {t('call')}
          </a>
        </div>
      )}

      <div className="panel">
        <h3>{t('timeline')}</h3>
        <ol className="timeline">
          {STEPS.map((step, index) => {
            const entry = order.timeline.find((item) => item.status === step);
            const done = index <= currentIndex;
            const current = index === currentIndex;
            return (
              <li key={step} className={`${done ? 'done' : ''} ${current ? 'current' : ''}`}>
                <span className="tl-dot">{done ? <Icon name="check" size={11} /> : ''}</span>
                <div className="tl-body">
                  <strong>{t(step)}</strong>
                  {entry && <span className="muted small">{clock(entry.at, lang)}</span>}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="panel">
        <h3>{t('orderDetails')}</h3>
        <div className="mini-items">
          {order.items.map((item) => (
            <div key={item.productId} className="mini-item">
              <img src={item.image} alt={item.name} />
              <span>{lang === 'ar' ? item.name : item.nameEn}</span>
              <span className="muted">×{item.qty}</span>
              <Money value={item.price * item.qty} />
            </div>
          ))}
        </div>
        <div className="summary">
          <div><span>{t('subtotal')}</span><Money value={order.subtotal} /></div>
          <div><span>{t('delivery')}</span><Money value={order.deliveryFee} /></div>
          <div className="summary-total"><span>{t('total')}</span><Money value={order.total} /></div>
        </div>
        <p className="muted small addr-line">
          <Icon name="pin" size={14} /> {lang === 'ar' ? order.address : order.addressEn || order.address}
        </p>
      </div>

      {status === 'delivered' && (
        <div className="panel rate-panel">
          <h3>{t('rate')}</h3>
          <div className="stars">★★★★★</div>
        </div>
      )}
    </div>
  );
}

export function AccountPage() {
  const { t, lang, setLang, user, logout, cartCount } = useApp();
  return (
    <div className="account">
      <div className="profile-card">
        <span className="profile-avatar">{user.avatar || '👤'}</span>
        <div>
          <h1>{lang === 'ar' ? user.name : user.nameEn || user.name}</h1>
          <span className="muted">{user.phone}</span>
        </div>
      </div>

      <div className="panel">
        <div className="row"><span>{t('address')}</span><strong>{lang === 'ar' ? user.address : user.addressEn || user.address}</strong></div>
        <div className="row"><span>{t('cart')}</span><strong>{cartCount} {t('itemsCount')}</strong></div>
        <div className="row"><span>{t('language')}</span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>
            {lang === 'ar' ? 'English' : 'العربية'}
          </button>
        </div>
      </div>

      <div className="panel">
        <Link to="/orders" className="row link"><span>{t('orders')}</span><Icon name="arrowLeft" size={16} /></Link>
        <Link to="/cart" className="row link"><span>{t('cart')}</span><Icon name="arrowLeft" size={16} /></Link>
      </div>

      <button type="button" className="btn btn-ghost btn-block" onClick={logout}>{t('logout')}</button>
      <p className="muted small center">Wasel demo · React + Node + Express</p>
    </div>
  );
}
