import { useState } from 'react';
import { useApp } from '../state';
import { api, money, timeAgo } from '../api';
import { useFetch, useOrderFeed } from '../hooks';
import { Icon, StatusBadge, Money, Spinner, EmptyState, StatCard } from '../components/ui';

const ACTIVE = ['accepted', 'preparing', 'ready', 'picked', 'on_the_way'];

function OrderItems({ order, lang }) {
  return (
    <div className="shop-items">
      {order.items.map((item) => (
        <div key={item.productId} className="shop-item">
          <span className="qty-pill">{item.qty}×</span>
          <span>{lang === 'ar' ? item.name : item.nameEn}</span>
          <Money value={item.price * item.qty} className="muted small" />
        </div>
      ))}
    </div>
  );
}

export function StoreHome() {
  const { t, lang, user } = useApp();
  const { data, reload, loading } = useFetch('/orders', { poll: 12000 });
  const { data: storeData } = useFetch(`/stores/${user.storeId}`);
  const [busy, setBusy] = useState('');
  useOrderFeed(() => reload());

  const orders = data?.orders || [];
  const pending = orders.filter((order) => order.status === 'pending');
  const active = orders.filter((order) => ACTIVE.includes(order.status));
  const today = orders.filter((order) => new Date(order.createdAt).toDateString() === new Date().toDateString());
  const sales = today.filter((order) => order.status !== 'rejected').reduce((sum, order) => sum + order.subtotal, 0);
  const commission = today.filter((order) => order.status !== 'rejected').reduce((sum, order) => sum + order.commission, 0);

  async function setStatus(order, status) {
    setBusy(order.id + status);
    try {
      await api(`/orders/${order.id}/status`, { method: 'PATCH', body: { status } });
      reload();
    } finally {
      setBusy('');
    }
  }

  if (loading) return <Spinner />;

  return (
    <div className="store-panel">
      <div className="panel-head">
        <div>
          <h1>{lang === 'ar' ? storeData?.store?.name : storeData?.store?.nameEn}</h1>
          <span className="muted small">
            <span className="live-dot" /> {t('open')} · {today.length} {t('orders')} {t('today')}
          </span>
        </div>
        <span className="pill-open">{t('storePanel')}</span>
      </div>

      <div className="stat-grid three">
        <StatCard label={t('today')} value={today.length} icon="receipt" tone="brand" />
        <StatCard label={t('sales')} value={money(sales, lang)} icon="wallet" tone="green" />
        <StatCard label={t('commissionDue')} value={money(commission, lang)} icon="trend" tone="purple" />
      </div>

      <div className="section">
        <div className="sec-head">
          <h2>{t('newOrders')} <span className="count-chip">{pending.length}</span></h2>
          <span className="muted small">{t('update')} · 12s</span>
        </div>

        {!pending.length && <EmptyState icon="check" title={t('noData')} sub={t('waitingCourier')} />}

        <div className="new-order-list">
          {pending.map((order) => (
            <div key={order.id} className="new-order">
              <div className="new-order-head">
                <div>
                  <strong>{order.code}</strong>
                  <span className="muted small"> · {timeAgo(order.createdAt, lang)}</span>
                </div>
                <StatusBadge status={order.status} />
              </div>
              <OrderItems order={order} lang={lang} />
              <p className="muted small addr-line"><Icon name="pin" size={13} /> {lang === 'ar' ? order.address : order.addressEn}</p>
              <div className="new-order-foot">
                <Money value={order.total} className="price-lg" />
                <div className="new-order-actions">
                  <button type="button" className="btn btn-ghost btn-sm" disabled={busy === order.id + 'rejected'} onClick={() => setStatus(order, 'rejected')}>
                    <Icon name="x" size={15} /> {t('reject')}
                  </button>
                  <button type="button" className="btn btn-primary btn-sm" disabled={busy === order.id + 'accepted'} onClick={() => setStatus(order, 'accepted')}>
                    <Icon name="check" size={15} /> {t('accept')}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="section">
        <div className="sec-head">
          <h2>{t('activeOrders')}</h2>
        </div>
        <div className="active-list">
          {active.map((order) => (
            <div key={order.id} className="active-row">
              <div className="active-row-main">
                <strong>{order.code}</strong>
                <span className="muted small">{order.items.length} {t('itemsCount')} · {timeAgo(order.createdAt, lang)}</span>
              </div>
              <StatusBadge status={order.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function StoreOrders() {
  const { t, lang } = useApp();
  const { data, reload, loading } = useFetch('/orders', { poll: 12000 });
  const [tab, setTab] = useState('active');
  const [busy, setBusy] = useState('');
  useOrderFeed(() => reload());

  const orders = data?.orders || [];
  const list = orders.filter((order) =>
    tab === 'active' ? ACTIVE.includes(order.status) : ['delivered', 'rejected', 'cancelled'].includes(order.status),
  );

  const nextStep = { accepted: 'preparing', preparing: 'ready' };
  const nextLabel = { preparing: 'startPreparing', ready: 'markReady' };

  async function advance(order) {
    const status = nextStep[order.status];
    if (!status) return;
    setBusy(order.id);
    try {
      await api(`/orders/${order.id}/status`, { method: 'PATCH', body: { status } });
      reload();
    } finally {
      setBusy('');
    }
  }

  if (loading) return <Spinner />;

  return (
    <div>
      <h1 className="page-title">{t('activeOrders')}</h1>
      <div className="segmented">
        <button type="button" className={tab === 'active' ? 'active' : ''} onClick={() => setTab('active')}>{t('activeOrders')}</button>
        <button type="button" className={tab === 'done' ? 'active' : ''} onClick={() => setTab('done')}>{t('completed')}</button>
      </div>

      {!list.length && <EmptyState icon="box" title={t('noData')} />}

      <div className="card-list">
        {list.map((order) => (
          <div key={order.id} className="panel order-panel">
            <div className="panel-row">
              <div>
                <strong>{order.code}</strong>
                <span className="muted small"> · {timeAgo(order.createdAt, lang)}</span>
              </div>
              <StatusBadge status={order.status} />
            </div>
            <OrderItems order={order} lang={lang} />
            <div className="panel-row">
              <Money value={order.total} className="price-lg" />
              {nextStep[order.status] ? (
                <button type="button" className="btn btn-primary btn-sm" disabled={busy === order.id} onClick={() => advance(order)}>
                  {t(nextLabel[nextStep[order.status]])}
                </button>
              ) : (
                <span className="muted small">
                  {order.status === 'ready' ? t('waitingCourier') : order.courier ? `${t('courier')}: ${lang === 'ar' ? order.courier.name : order.courier.nameEn}` : ''}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StoreProducts() {
  const { t, lang, user } = useApp();
  const { data, reload } = useFetch(`/stores/${user.storeId}`);
  const [busy, setBusy] = useState('');

  if (!data) return <Spinner />;

  async function toggle(product) {
    setBusy(product.id);
    try {
      await api(`/products/${product.id}`, { method: 'PATCH', body: { available: !product.available } });
      reload();
    } finally {
      setBusy('');
    }
  }

  return (
    <div>
      <h1 className="page-title">{t('products')}</h1>
      <p className="muted">{data.store.name} · {data.products.length} {t('products')}</p>
      <div className="product-list">
        {data.products.map((product) => (
          <div key={product.id} className={`product-row ${product.available ? '' : 'off'}`}>
            <img src={product.image} alt={product.name} />
            <div className="product-row-body">
              <strong>{lang === 'ar' ? product.name : product.nameEn}</strong>
              <span className="muted small">{lang === 'ar' ? product.desc : product.descEn}</span>
            </div>
            <Money value={product.price} />
            <button type="button" className={`switch ${product.available ? 'on' : ''}`} onClick={() => toggle(product)} disabled={busy === product.id} aria-label="toggle">
              <span />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StoreStats() {
  const { t, lang } = useApp();
  const { data } = useFetch('/orders', { poll: 20000 });
  const orders = data?.orders || [];
  const done = orders.filter((order) => order.status === 'delivered');
  const sales = done.reduce((sum, order) => sum + order.subtotal, 0);
  const commission = done.reduce((sum, order) => sum + order.commission, 0);

  const days = [];
  for (let i = 6; i >= 0; i -= 1) {
    const date = new Date(Date.now() - i * 86400000);
    const key = date.toISOString().slice(0, 10);
    days.push({ key, value: orders.filter((order) => order.createdAt.slice(0, 10) === key).length });
  }
  const max = Math.max(1, ...days.map((day) => day.value));

  return (
    <div>
      <h1 className="page-title">{t('stats')}</h1>
      <div className="stat-grid">
        <StatCard label={t('completed')} value={done.length} icon="check" tone="green" />
        <StatCard label={t('sales')} value={money(sales, lang)} icon="wallet" tone="brand" />
        <StatCard label={t('commissionDue')} value={money(commission, lang)} icon="trend" tone="purple" />
      </div>

      <div className="panel">
        <h3>{t('last7days')}</h3>
        <div className="bar-chart">
          {days.map((day) => (
            <div key={day.key} className="bar-col">
              <div className="bar" style={{ height: `${Math.max(8, (day.value / max) * 100)}%` }}>
                <span>{day.value}</span>
              </div>
              <span className="bar-label">{day.key.slice(8)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
