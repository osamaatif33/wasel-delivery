import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../state';
import { Icon } from '../components/ui';

const DEMO = [
  { role: 'customer', phone: '01000000001', name: 'أسامة عاطف', nameEn: 'Osama Atef', icon: 'user', tone: 'brand' },
  { role: 'store', phone: '01000000002', name: 'مطعم البركة', nameEn: 'Al Baraka Restaurant', icon: 'store', tone: 'blue' },
  { role: 'courier', phone: '01000000003', name: 'كريم محمود', nameEn: 'Karim Mahmoud', icon: 'scooter', tone: 'green' },
  { role: 'admin', phone: '01000000009', name: 'إدارة واصل', nameEn: 'Wasel Admin', icon: 'shield', tone: 'purple' },
];

const roleLabel = { customer: 'customer', store: 'storeRole', courier: 'courierRole', admin: 'adminRole' };
const homeFor = { customer: '/', store: '/store', courier: '/courier', admin: '/admin' };

export default function Login() {
  const { t, lang, setLang, login } = useApp();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('01000000001');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event, overridePhone) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const user = await login(overridePhone || phone, password);
      navigate(homeFor[user.role] || '/', { replace: true });
    } catch (err) {
      setError(t('wrongCredentials'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login">
      <section className="login-brand">
        <div className="brand-mark big">
          <Icon name="bolt" size={30} />
        </div>
        <h1 className="login-title">{t('appName')}</h1>
        <p className="login-tag">{t('tagline')}</p>
        <div className="role-chips">
          {DEMO.map((demo) => (
            <div key={demo.role} className="role-chip">
              <Icon name={demo.icon} size={16} />
              <span>{t(roleLabel[demo.role])}</span>
            </div>
          ))}
        </div>
        <div className="login-art" aria-hidden="true">
          <div className="art-card a1">🛵</div>
          <div className="art-card a2">🍔</div>
          <div className="art-card a3">💊</div>
          <div className="art-card a4">📦</div>
        </div>
      </section>

      <section className="login-form-wrap">
        <button type="button" className="lang-toggle login-lang" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>
          <Icon name="globe" size={16} />
          {t('language')}
        </button>
        <form className="login-form" onSubmit={submit}>
          <h2>{t('login')}</h2>
          <p className="muted">{t('loginHint')}</p>

          <label className="field">
            <span>{t('phone')}</span>
            <input value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" autoComplete="username" />
          </label>
          <label className="field">
            <span>{t('password')}</span>
            <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" autoComplete="current-password" />
          </label>

          {error && <p className="form-error">{error}</p>}

          <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
            {busy ? t('loading') : t('signIn')}
          </button>
        </form>

        <div className="demo-box">
          <div className="demo-head">
            <strong>{t('demoAccounts')}</strong>
            <span className="muted">{t('demoHint')}</span>
          </div>
          <div className="demo-grid">
            {DEMO.map((demo) => (
              <button
                key={demo.role}
                type="button"
                className={`demo-card tone-${demo.tone}`}
                onClick={(event) => {
                  setPhone(demo.phone);
                  submit(event, demo.phone);
                }}
              >
                <span className="demo-icon">
                  <Icon name={demo.icon} size={18} />
                </span>
                <span className="demo-text">
                  <strong>{lang === 'ar' ? demo.name : demo.nameEn}</strong>
                  <span>{t(roleLabel[demo.role])} · {demo.phone}</span>
                </span>
                <Icon name="arrowLeft" size={16} className="demo-arrow" />
              </button>
            ))}
          </div>
          <p className="demo-pass">{t('password')}: <code>123456</code></p>
        </div>
      </section>
    </div>
  );
}
