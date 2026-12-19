import { useState } from 'react';
import { useApp } from '../state';
import { money, timeAgo } from '../api';
import { useFetch, useOrderFeed } from '../hooks';
import { Icon, StatusBadge, Money, Spinner, EmptyState, StatCard } from '../components/ui';

const STATUS_LIST = ['pending', 'accepted', 'preparing', 'ready', 'picked', 'on_the_way', 'delivered', 'rejected'];

function Donut({ data, total }) {
  const { t } = useApp();
  const colors = {
    pending: '#F79009',
    accepted: '#2E90FA',
    preparing: '#7A5AF8',
    ready: '#14B8A6',
    picked: '#6366F1',
    on_the_way: '#FF5A1F',
    delivered: '#12B76A',
    rejected: '#F04438',
  };
  let offset = 0;
  const segments = STATUS_LIST.filter((status) => data[status]).map((status) => {
    const value = data[status];
    const percent = total ? (value / total) * 100 : 0;
    const segment = { status, value, percent, offset, color: colors[status] };
    offset += percent;
    return segment;
  });
  const gradient = segments
    .map((segment) => `${segment.color} ${segment.offset}% ${segment.offset + segment.percent}%`)
    .join(', ');

  return (
    <div className="donut-wrap">
      <div className="donut" style={{ background: `conic-gradient(${gradient || '#E5E7EB 0% 100%'})` }}>
        <div className="donut-hole">
          <strong>{total}</strong>
          <span>orders</span>
        </div>
      </div>
      <ul className="legend">
        {segments.map((segment) => (
          <li key={segment.status}>
            <span className="legend-dot" style={{ background: segment.color }} />
            {t(segment.status)}
            <strong>{segment.value}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AdminOverview() {
  const { t, lang } = useApp();
  const { data, reload, loading } = useFetch('/admin/overview', { poll: 15000 });
  useOrderFeed(() => reload());

  if (loading || !data) return <Spinner />;

  const { stats, days, statusBreakdown, topStores } = data;
  const max = Math.max(1, ...days.map((day) => day.orders));

  return (
    <div className="admin">
      <div className="panel-head">
        <div>
          <h1>{t('overview')}</h1>
          <span className="muted small">Wasel platform · live</span>
        </div>
        <span className="pill-open"><span className="live-dot" /> {t('live')}</span>
      </div>

      <div className="stat-grid admin-stats">
        <StatCard label={t('totalOrders')} value={stats.orders} icon="receipt" tone="brand" />
        <StatCard label={t('revenue')} value={money(stats.revenue, lang)} icon="wallet" tone="green" />
        <StatCard label={t('platformCommission')} value={money(stats.commission, lang)} icon="trend" tone="purple" />
        <StatCard label={t('activeNow')} value={stats.activeOrders} icon="bolt" tone="blue" />
        <StatCard label={t('avgOrder')} value={money(stats.avgOrder, lang)} icon="chart" tone="amber" />
        <StatCard label={t('couriers')} value={stats.couriers} icon="scooter" tone="teal" />
      </div>

      <div className="admin-grid">
        <div className="panel">
          <div className="panel-row">
            <h3>{t('last7days')}</h3>
            <span className="muted small">{stats.delivered} {t('delivered')}</span>
          </div>
          <div className="bar-chart tall">
            {days.map((day) => (
              <div key={day.date} className="bar-col">
                <div className="bar" style={{ height: `${Math.max(10, (day.orders / max) * 100)}%` }}>
                  <span>{day.orders}</span>
                </div>
                <span className="bar-label">{day.date.slice(8)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <h3>{t('statusDistribution')}</h3>
          <Donut data={statusBreakdown} total={stats.orders} />
        </div>
      </div>

      <div className="panel">
        <div className="panel-row">
          <h3>{t('topStores')}</h3>
          <span className="muted small">{t('commission')}</span>
        </div>
        <div className="top-stores">
          {topStores.map((store, index) => (
            <div key={store.id} className="top-store">
              <span className="rank">{index + 1}</span>
              <span className="store-emoji">{store.logo}</span>
              <div className="top-store-body">
                <strong>{lang === 'ar' ? store.name : store.nameEn}</strong>
                <div className="progress">
                  <span style={{ width: `${Math.max(6, (store.sales / (topStores[0]?.sales || 1)) * 100)}%` }} />
                </div>
              </div>
              <div className="top-store-num">
                <strong>{money(store.sales, lang)}</strong>
                <span className="muted small">{store.orders} {t('orders')}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminOrders() {
  const { t, lang } = useApp();
  const { data, reload } = useFetch('/admin/orders', { poll: 12000 });
  const [filter, setFilter] = useState('all');
  useOrderFeed(() => reload());

  if (!data) return <Spinner />;
  const orders = data.orders.filter((order) => filter === 'all' || order.status === filter);

  return (
    <div>
      <h1 className="page-title">{t('allOrders')}</h1>
      <div className="filter-row">
        <select value={filter} onChange={(event) => setFilter(event.target.value)}>
          <option value="all">{t('all')}</option>
          {STATUS_LIST.map((status) => (
            <option key={status} value={status}>{t(status)}</option>
          ))}
        </select>
        <span className="muted small">{orders.length} {t('orders')}</span>
      </div>

      <div className="table-card">
        <table className="table">
          <thead>
            <tr>
              <th>{t('orderNumber')}</th>
              <th>{t('store')}</th>
              <th>{t('customer')}</th>
              <th>{t('status')}</th>
              <th>{t('total')}</th>
              <th>{t('commission')}</th>
              <th>{t('orderTime')}</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td><strong>{order.code}</strong></td>
                <td>{lang === 'ar' ? order.store?.name : order.store?.nameEn}</td>
                <td>{order.customer?.name}</td>
                <td><StatusBadge status={order.status} /></td>
                <td><Money value={order.total} /></td>
                <td className="muted"><Money value={order.commission} /></td>
                <td className="muted small">{timeAgo(order.createdAt, lang)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminStores() {
  const { t, lang } = useApp();
  const { data } = useFetch('/admin/stores', { poll: 20000 });
  if (!data) return <Spinner />;

  return (
    <div>
      <h1 className="page-title">{t('stores')}</h1>
      <div className="table-card">
        <table className="table">
          <thead>
            <tr>
              <th>{t('storeName')}</th>
              <th>{t('categories')}</th>
              <th>{t('ordersCount')}</th>
              <th>{t('totalSales')}</th>
              <th>{t('commission')}</th>
              <th>{t('rating')}</th>
            </tr>
          </thead>
          <tbody>
            {data.stores.map((store) => (
              <tr key={store.id}>
                <td>
                  <span className="store-emoji">{store.logo}</span> <strong>{lang === 'ar' ? store.name : store.nameEn}</strong>
                </td>
                <td className="muted">{t(store.category)}</td>
                <td>{store.orders}</td>
                <td><Money value={store.sales} /></td>
                <td className="muted"><Money value={store.commission} /> · {Math.round(store.commissionRate * 100)}%</td>
                <td>★ {store.rating}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminCouriers() {
  const { t, lang } = useApp();
  const { data } = useFetch('/admin/couriers', { poll: 20000 });
  if (!data) return <Spinner />;

  return (
    <div>
      <h1 className="page-title">{t('couriers')}</h1>
      <div className="courier-grid">
        {data.couriers.map((courier) => (
          <div key={courier.id} className="panel courier-card">
            <div className="panel-row">
              <div className="courier-head">
                <span className="courier-avatar">{courier.avatar}</span>
                <div>
                  <strong>{lang === 'ar' ? courier.name : courier.nameEn}</strong>
                  <span className="muted small">{courier.phone}</span>
                </div>
              </div>
              <span className={`online-pill ${courier.active ? 'on' : 'off'}`}>
                <span className="live-dot" /> {courier.active ? t('active') : t('offline')}
              </span>
            </div>
            <div className="courier-stats">
              <div><span>{t('deliveries')}</span><strong>{courier.deliveries}</strong></div>
              <div><span>{t('earnings')}</span><strong>{money(courier.earnings, lang)}</strong></div>
              <div><span>{t('rating')}</span><strong>★ {courier.rating}</strong></div>
            </div>
            <span className="muted small"><Icon name="scooter" size={14} /> {lang === 'ar' ? courier.vehicle : courier.vehicleEn}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminReports() {
  const { t, lang } = useApp();
  const { data } = useFetch('/admin/stores', { poll: 30000 });
  const { data: overview } = useFetch('/admin/overview');
  if (!data || !overview) return <Spinner />;

  const totalSales = data.stores.reduce((sum, store) => sum + store.sales, 0);
  const totalCommission = data.stores.reduce((sum, store) => sum + store.commission, 0);

  function exportCsv() {
    const header = 'store,orders,sales,commission\n';
    const rows = data.stores.map((store) => `${store.nameEn},${store.orders},${store.sales},${store.commission}`).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'wasel-commissions.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="panel-head">
        <h1>{t('reports')}</h1>
        <button type="button" className="btn btn-ghost btn-sm" onClick={exportCsv}>
          <Icon name="receipt" size={15} /> {t('exportCsv')}
        </button>
      </div>

      <div className="stat-grid">
        <StatCard label={t('totalSales')} value={money(totalSales, lang)} icon="wallet" tone="brand" />
        <StatCard label={t('platformCommission')} value={money(totalCommission, lang)} icon="trend" tone="purple" />
        <StatCard label={t('delivered')} value={overview.stats.delivered} icon="check" tone="green" />
      </div>

      <div className="table-card">
        <table className="table">
          <thead>
            <tr>
              <th>{t('storeName')}</th>
              <th>{t('ordersCount')}</th>
              <th>{t('totalSales')}</th>
              <th>{t('commission')}</th>
              <th>%</th>
            </tr>
          </thead>
          <tbody>
            {data.stores.map((store) => (
              <tr key={store.id}>
                <td><span className="store-emoji">{store.logo}</span> <strong>{lang === 'ar' ? store.name : store.nameEn}</strong></td>
                <td>{store.orders}</td>
                <td><Money value={store.sales} /></td>
                <td><Money value={store.commission} /></td>
                <td className="muted">{Math.round(store.commissionRate * 100)}%</td>
              </tr>
            ))}
            <tr className="total-row">
              <td><strong>{t('total')}</strong></td>
              <td>{data.stores.reduce((sum, store) => sum + store.orders, 0)}</td>
              <td><strong><Money value={totalSales} /></strong></td>
              <td><strong><Money value={totalCommission} /></strong></td>
              <td />
            </tr>
          </tbody>
        </table>
      </div>

      {!data.stores.length && <EmptyState icon="chart" title={t('noData')} />}
    </div>
  );
}
