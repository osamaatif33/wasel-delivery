import { useApp } from '../state';
import { money } from '../api';

const paths = {
  home: 'M3 10.2 12 3l9 7.2V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1z',
  receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6 M9 12h6 M9 16h4',
  cart: 'M4 5h2l2.2 10.2a1 1 0 0 0 1 .8h8.4a1 1 0 0 0 1-.8L20 8H7 M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2 M17 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M4 21c0-3.6 3.6-6 8-6s8 2.4 8 6',
  store: 'M4 9h16l-1.4-5H5.4z M5 9v11h14V9 M9 20v-6h6v6',
  box: 'M12 3 4 7v10l8 4 8-4V7z M4 7l8 4 8-4 M12 11v10',
  chart: 'M4 20V10 M10 20V4 M16 20v-7 M22 20H2',
  scooter: 'M5 18a3 3 0 1 0 0-6 3 3 0 0 0 0 6 M19 18a3 3 0 1 0 0-6 3 3 0 0 0 0 6 M8 15h8l2-8h-3 M13 7H9',
  users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7 M2 20c0-3.3 3.1-5.5 7-5.5s7 2.2 7 5.5 M17 4.5a3.5 3.5 0 0 1 0 7 M18 14.7c2.4.6 4 2.4 4 5.3',
  pin: 'M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5',
  shield: 'M12 3l8 3v6c0 5-3.4 8.3-8 9-4.6-.7-8-4-8-9V6z',
  bell: 'M18 9a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6 M10.5 20a1.8 1.8 0 0 0 3 0',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14 M20 20l-3.6-3.6',
  plus: 'M12 5v14 M5 12h14',
  minus: 'M5 12h14',
  check: 'M4 12.5 9 17.5 20 6.5',
  x: 'M6 6l12 12 M18 6 6 18',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18 M12 7.5V12l3 2',
  phone: 'M6.5 3h3l1.5 4-2 1.5a12 12 0 0 0 5.5 5.5L16 12l4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.2 2 2 0 0 1 6.5 3z',
  star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.8z',
  power: 'M12 3v9 M7 6.5a7 7 0 1 0 10 0',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18 M3.5 9h17 M3.5 15h17 M12 3c-2.5 2.4-3.8 5.4-3.8 9s1.3 6.6 3.8 9c2.5-2.4 3.8-5.4 3.8-9S14.5 5.4 12 3z',
  arrow: 'M15 6l-6 6 6 6',
  arrowLeft: 'M9 6l6 6-6 6',
  filter: 'M4 6h16 M7 12h10 M10 18h4',
  bolt: 'M13 3 5 14h6l-1 7 8-11h-6z',
  wallet: 'M3 7.5A2.5 2.5 0 0 1 5.5 5H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5.5A2.5 2.5 0 0 1 3 16.5z M3 9h18 M16.5 14h1.5',
  bag: 'M6 8h12l1 13H5z M9 8V6a3 3 0 0 1 6 0v2',
  trend: 'M3 17l6-6 4 4 8-8 M21 7h-5 M21 7v5',
};

export function Icon({ name, size = 20, stroke = 1.8, className = '' }) {
  const d = paths[name] || paths.box;
  return (
    <svg className={`icon ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const statusTone = {
  pending: 'amber',
  accepted: 'blue',
  preparing: 'purple',
  ready: 'teal',
  picked: 'indigo',
  on_the_way: 'brand',
  delivered: 'green',
  rejected: 'red',
  cancelled: 'gray',
};

export function StatusBadge({ status }) {
  const { t } = useApp();
  return (
    <span className={`badge badge-${statusTone[status] || 'gray'}`}>
      <span className="dot" />
      {t(status)}
    </span>
  );
}

export function Money({ value, className = '' }) {
  const { lang } = useApp();
  return <span className={className}>{money(value, lang)}</span>;
}

export function Spinner() {
  return <div className="spinner" role="status" aria-label="loading" />;
}

export function EmptyState({ icon = 'box', title, sub, action }) {
  return (
    <div className="empty">
      <div className="empty-icon">
        <Icon name={icon} size={26} />
      </div>
      <p className="empty-title">{title}</p>
      {sub && <p className="empty-sub">{sub}</p>}
      {action}
    </div>
  );
}

export function StatCard({ label, value, icon, tone = 'brand', hint }) {
  return (
    <div className={`stat stat-${tone}`}>
      <div className="stat-top">
        <span className="stat-icon">
          <Icon name={icon} size={18} />
        </span>
        <span className="stat-label">{label}</span>
      </div>
      <div className="stat-value">{value}</div>
      {hint && <div className="stat-hint">{hint}</div>}
    </div>
  );
}

export function Segmented({ options, value, onChange }) {
  return (
    <div className="segmented">
      {options.map((option) => (
        <button key={option.value} type="button" className={option.value === value ? 'active' : ''} onClick={() => onChange(option.value)}>
          {option.label}
          {option.count != null && <span className="seg-count">{option.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function QtyStepper({ qty, onChange }) {
  return (
    <div className="stepper">
      <button type="button" onClick={() => onChange(qty - 1)} aria-label="decrease">
        <Icon name="minus" size={14} />
      </button>
      <span>{qty}</span>
      <button type="button" onClick={() => onChange(qty + 1)} aria-label="increase">
        <Icon name="plus" size={14} />
      </button>
    </div>
  );
}
