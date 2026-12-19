import { Navigate, Route, Routes, NavLink, useLocation } from 'react-router-dom';
import { useApp } from './state';
import { Icon, Spinner } from './components/ui';
import Login from './pages/Login';
import { Home, StorePage, CartPage, CheckoutPage, OrdersPage, TrackPage, AccountPage } from './pages/Customer';
import { StoreHome, StoreOrders, StoreProducts, StoreStats } from './pages/StorePanel';
import { CourierHome, CourierActive, CourierHistory } from './pages/Courier';
import { AdminOverview, AdminOrders, AdminStores, AdminCouriers, AdminReports } from './pages/Admin';

const homeFor = { customer: '/', store: '/store', courier: '/courier', admin: '/admin' };

function useNav() {
  const { t, cartCount } = useApp();
  return {
    customer: [
      { to: '/', icon: 'home', label: t('home'), end: true },
      { to: '/orders', icon: 'receipt', label: t('orders') },
      { to: '/cart', icon: 'cart', label: t('cart'), badge: cartCount },
      { to: '/account', icon: 'user', label: t('account') },
    ],
    store: [
      { to: '/store', icon: 'receipt', label: t('newOrders'), end: true },
      { to: '/store/orders', icon: 'box', label: t('activeOrders') },
      { to: '/store/products', icon: 'bag', label: t('products') },
      { to: '/store/stats', icon: 'chart', label: t('stats') },
    ],
    courier: [
      { to: '/courier', icon: 'scooter', label: t('available'), end: true },
      { to: '/courier/active', icon: 'pin', label: t('myOrders') },
      { to: '/courier/history', icon: 'clock', label: t('history') },
    ],
    admin: [
      { to: '/admin', icon: 'chart', label: t('overview'), end: true },
      { to: '/admin/orders', icon: 'receipt', label: t('allOrders') },
      { to: '/admin/stores', icon: 'store', label: t('stores') },
      { to: '/admin/couriers', icon: 'scooter', label: t('couriers') },
      { to: '/admin/reports', icon: 'trend', label: t('reports') },
    ],
  };
}

function Shell({ children }) {
  const { user, t, lang, setLang, logout } = useApp();
  const nav = useNav();
  const items = nav[user.role] || [];
  const location = useLocation();

  return (
    <div className={`app role-${user.role}`}>
      <aside className="sidenav">
        <div className="sidenav-brand">
          <div className="brand-mark">
            <Icon name="bolt" size={20} />
          </div>
          <div>
            <strong>{t('appName')}</strong>
            <span>{t('tagline')}</span>
          </div>
        </div>
        <nav className="sidenav-links">
          {items.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => (isActive ? 'active' : '')}>
              <Icon name={item.icon} size={19} />
              <span>{item.label}</span>
              {item.badge ? <span className="nav-badge">{item.badge}</span> : null}
            </NavLink>
          ))}
        </nav>
        <div className="sidenav-user">
          <span className="avatar">{user.avatar || '👤'}</span>
          <div>
            <strong>{lang === 'ar' ? user.name : user.nameEn || user.name}</strong>
            <span>{t(user.role === 'store' ? 'storeRole' : user.role === 'courier' ? 'courierRole' : user.role === 'admin' ? 'adminRole' : 'customer')}</span>
          </div>
          <button type="button" className="icon-btn" onClick={logout} aria-label={t('logout')}>
            <Icon name="power" size={17} />
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="topbar-brand">
            <div className="brand-mark small mobile-only">
              <Icon name="bolt" size={17} />
            </div>
            <div className="topbar-title">
              <strong>{lang === 'ar' ? user.name : user.nameEn || user.name}</strong>
              <span className="muted small">{t(user.role === 'store' ? 'storePanel' : user.role === 'courier' ? 'courierRole' : user.role === 'admin' ? 'adminRole' : 'customer')}</span>
            </div>
          </div>
          <div className="topbar-actions">
            <button type="button" className="lang-toggle" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>
              <Icon name="globe" size={15} />
              {t('language')}
            </button>
            <button type="button" className="icon-btn desktop-hide" onClick={logout} aria-label={t('logout')}>
              <Icon name="power" size={17} />
            </button>
          </div>
        </header>

        <main className="page" key={location.pathname}>
          {children}
        </main>

        <nav className="tabbar">
          {items.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => (isActive ? 'active' : '')}>
              <span className="tab-icon">
                <Icon name={item.icon} size={20} />
                {item.badge ? <span className="nav-badge">{item.badge}</span> : null}
              </span>
              <span className="tab-label">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}

function Guard({ roles, children }) {
  const { user, ready } = useApp();
  if (!ready) {
    return (
      <div className="splash">
        <div className="brand-mark big">
          <Icon name="bolt" size={30} />
        </div>
        <Spinner />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor[user.role] || '/'} replace />;
  return <Shell>{children}</Shell>;
}

function Root() {
  const { user } = useApp();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'customer') return <Home />;
  return <Navigate to={homeFor[user.role]} replace />;
}

export default function App() {
  const { user, ready } = useApp();
  return (
    <Routes>
      <Route path="/login" element={ready && user ? <Navigate to={homeFor[user.role] || '/'} replace /> : <Login />} />
      <Route path="/" element={<Guard roles={['customer']}><Root /></Guard>} />
      <Route path="/store/:id" element={<Guard roles={['customer']}><StorePage /></Guard>} />
      <Route path="/cart" element={<Guard roles={['customer']}><CartPage /></Guard>} />
      <Route path="/checkout" element={<Guard roles={['customer']}><CheckoutPage /></Guard>} />
      <Route path="/orders" element={<Guard roles={['customer']}><OrdersPage /></Guard>} />
      <Route path="/orders/:id" element={<Guard roles={['customer']}><TrackPage /></Guard>} />
      <Route path="/account" element={<Guard roles={['customer']}><AccountPage /></Guard>} />

      <Route path="/store" element={<Guard roles={['store']}><StoreHome /></Guard>} />
      <Route path="/store/orders" element={<Guard roles={['store']}><StoreOrders /></Guard>} />
      <Route path="/store/products" element={<Guard roles={['store']}><StoreProducts /></Guard>} />
      <Route path="/store/stats" element={<Guard roles={['store']}><StoreStats /></Guard>} />

      <Route path="/courier" element={<Guard roles={['courier']}><CourierHome /></Guard>} />
      <Route path="/courier/active" element={<Guard roles={['courier']}><CourierActive /></Guard>} />
      <Route path="/courier/history" element={<Guard roles={['courier']}><CourierHistory /></Guard>} />

      <Route path="/admin" element={<Guard roles={['admin']}><AdminOverview /></Guard>} />
      <Route path="/admin/orders" element={<Guard roles={['admin']}><AdminOrders /></Guard>} />
      <Route path="/admin/stores" element={<Guard roles={['admin']}><AdminStores /></Guard>} />
      <Route path="/admin/couriers" element={<Guard roles={['admin']}><AdminCouriers /></Guard>} />
      <Route path="/admin/reports" element={<Guard roles={['admin']}><AdminReports /></Guard>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
