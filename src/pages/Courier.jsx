import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../state';
import { api, money, timeAgo } from '../api';
import { useFetch, useOrderFeed } from '../hooks';
import { Icon, StatusBadge, Money, Spinner, EmptyState, StatCard } from '../components/ui';
import MapView from '../components/MapView';

function distanceKm(order) {
  const seed = order.id.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return (1.2 + (seed % 40) / 10).toFixed(1);
}

export function CourierHome() {
  const { t, lang, user } = useApp();
  const navigate = useNavigate();
  const { data, reload, loading } = useFetch('/orders?available=1', { poll: 10000 });
  const { data: mine } = useFetch('/orders', { poll: 15000 });
  const [busy, setBusy] = useState('');
  useOrderFeed(() => reload());

  const available = data?.orders || [];
  const myOrders = mine?.orders || [];
  const today = myOrders.filter((order) => new Date(order.createdAt).toDateString() === new Date().toDateString());
  const delivered = today.filter((order) => order.status === 'delivered');
  const earnings = delivered.reduce((sum, order) => sum + Math.round(order.deliveryFee * 0.8), 0);
  const active = myOrders.find((order) => ['picked', 'on_the_way'].includes(order.status));

  async function accept(order) {
    setBusy(order.id);
    try {
      await api(`/orders/${order.id}/accept`, { method: 'POST' });
      navigate('/courier/active');
    } finally {
      setBusy('');
    }
  }

  if (loading) return <Spinner />;

  return (
    <div className="courier-home">
      <div className="courier-banner">
        <div className="courier-banner-top">
          <span className="courier-avatar">🛵</span>
          <div>
            <strong>{lang === 'ar' ? user.name : user.nameEn}</strong>
            <span className="online-pill"><span className="live-dot" /> {t('online')}</span>
          </div>
        </div>
        <div className="courier-banner-stats">
          <div><span>{t('earnings')}</span><strong>{money(earnings, lang)}</strong></div>
          <div><span>{t('deliveries')}</span><strong>{delivered.length}</strong></div>
          <div><span>{t('rating')}</span><strong>★ {user.rating}</strong></div>
        </div>
      </div>

      {active && (
        <button type="button" className="active-order" onClick={() => navigate('/courier/active')}>
          <div className="active-order-map">
            <MapView progress={active.status === 'on_the_way' ? 0.8 : 0.62} height={110} />
          </div>
          <div className="active-order-body">
            <span className="muted small">{t('myOrders')} · {active.code}</span>
            <strong>{lang === 'ar' ? active.store?.name : active.store?.nameEn}</strong>
            <div className="active-order-foot">
              <StatusBadge status={active.status} />
              <span className="track-cta">{t('trackOrder')} <Icon name="arrowLeft" size={15} /></span>
            </div>
          </div>
        </button>
      )}

      <div className="sec-head">
        <h2>{t('availableOrders')} <span className="count-chip">{available.length}</span></h2>
        <span className="muted small">{t('update')} · 10s</span>
      </div>

      {!available.length && <EmptyState icon="scooter" title={t('noAvailable')} sub={t('waitingCourier')} />}

      <div className="card-list">
        {available.map((order) => (
          <div key={order.id} className="panel order-panel">
            <div className="panel-row">
              <div>
                <strong>{order.code}</strong>
                <span className="muted small"> · {timeAgo(order.createdAt, lang)}</span>
              </div>
              <span className="fee-chip">{money(Math.round(order.deliveryFee * 0.8), lang)}</span>
            </div>
            <div className="route-line">
              <span className="route-dot store" />
              <span>{lang === 'ar' ? order.store?.name : order.store?.nameEn}</span>
              <span className="muted small">{distanceKm(order)} {lang === 'ar' ? 'كم' : 'km'}</span>
            </div>
            <div className="route-line">
              <span className="route-dot home" />
              <span className="muted">{lang === 'ar' ? order.address : order.addressEn}</span>
            </div>
            <div className="panel-row">
              <span className="muted small">{order.items.length} {t('itemsCount')} · <Money value={order.total} /></span>
              <button type="button" className="btn btn-primary btn-sm" disabled={busy === order.id} onClick={() => accept(order)}>
                {t('accept')}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CourierActive() {
  const { t, lang } = useApp();
  const { data, reload } = useFetch('/orders', { poll: 8000 });
  const [busy, setBusy] = useState('');
  useOrderFeed(() => reload());

  const orders = data?.orders || [];
  const active = orders.find((order) => ['picked', 'on_the_way'].includes(order.status));

  async function advance(order) {
    const status = order.status === 'picked' ? 'on_the_way' : 'delivered';
    setBusy(order.id);
    try {
      await api(`/orders/${order.id}/status`, { method: 'PATCH', body: { status } });
      reload();
    } finally {
      setBusy('');
    }
  }

  if (!data) return <Spinner />;
  if (!active) return <EmptyState icon="pin" title={t('noAvailable')} sub={t('availableOrders')} />;

  return (
    <div className="courier-active">
      <div className="track-map">
        <MapView progress={active.status === 'on_the_way' ? 0.82 : 0.62} height={240} />
        <div className="track-eta">
          <span className="muted small">{active.status === 'picked' ? t('pickup') : t('on_the_way')}</span>
          <strong>{active.code}</strong>
        </div>
      </div>

      <div className="panel">
        <div className="panel-row">
          <strong>{lang === 'ar' ? active.store?.name : active.store?.nameEn}</strong>
          <StatusBadge status={active.status} />
        </div>
        <div className="route-line">
          <span className="route-dot home" />
          <span>{lang === 'ar' ? active.address : active.addressEn}</span>
        </div>
        <div className="panel-row">
          <span className="muted small">{active.customer?.name} · {active.customer?.phone}</span>
          <a className="btn btn-ghost btn-sm" href={`tel:${active.customer?.phone}`}><Icon name="phone" size={15} /> {t('call')}</a>
        </div>
        <div className="panel-row">
          <Money value={Math.round(active.deliveryFee * 0.8)} className="price-lg" />
          <span className="muted small">{t('deliveryFee')}: <Money value={active.deliveryFee} /></span>
        </div>
      </div>

      <button type="button" className="btn btn-primary btn-block" disabled={busy === active.id} onClick={() => advance(active)}>
        {active.status === 'picked' ? t('startDelivery') : t('completeDelivery')}
      </button>
    </div>
  );
}

export function CourierHistory() {
  const { t, lang } = useApp();
  const { data } = useFetch('/orders', { poll: 20000 });
  const orders = (data?.orders || []).filter((order) => ['delivered', 'on_the_way', 'picked'].includes(order.status));
  const done = orders.filter((order) => order.status === 'delivered');
  const earnings = done.reduce((sum, order) => sum + Math.round(order.deliveryFee * 0.8), 0);

  if (!data) return <Spinner />;

  return (
    <div>
      <h1 className="page-title">{t('history')}</h1>
      <div className="stat-grid">
        <StatCard label={t('deliveries')} value={done.length} icon="check" tone="green" />
        <StatCard label={t('earnings')} value={money(earnings, lang)} icon="wallet" tone="brand" />
      </div>
      {!done.length && <EmptyState icon="clock" title={t('noOrders')} />}
      <div className="card-list">
        {done.map((order) => (
          <div key={order.id} className="panel order-panel">
            <div className="panel-row">
              <div>
                <strong>{order.code}</strong>
                <span className="muted small"> · {timeAgo(order.createdAt, lang)}</span>
              </div>
              <StatusBadge status={order.status} />
            </div>
            <div className="panel-row">
              <span className="muted small">{lang === 'ar' ? order.store?.name : order.store?.nameEn}</span>
              <Money value={Math.round(order.deliveryFee * 0.8)} className="price" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
