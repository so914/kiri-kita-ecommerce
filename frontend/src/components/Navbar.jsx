import { useAuth } from '../context/AuthContext';
import { languages, useI18n } from '../context/I18nContext';
import { brand } from '../utils/brand';
import logo from '../assets/kirikita-logo.png';

const links = [
  { id: 'home', label: 'Dashboard' },
  { id: 'users', label: 'Users' },
  { id: 'products', label: 'Products' },
  { id: 'storefront', label: 'Storefront' },
  { id: 'orders', label: 'Orders' },
];

function Navbar({ activeView, onNavigate }) {
  const { logout, user } = useAuth();
  const { lang, setLang, ta } = useI18n();

  return (
    <nav className="sticky top-0 z-10 border-b border-line bg-white shadow-[0_4px_18px_rgba(25,70,60,0.04)]">
      <div className="mx-auto flex max-w-screen-2xl flex-col gap-3 px-3 py-3 sm:px-5 lg:flex-row lg:items-center lg:justify-between lg:px-6">
        <div className="flex items-center gap-3">
          <img src={logo} alt={brand} className="h-14 w-14 shrink-0 object-contain" />
          <div className="border-l border-line pl-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-strong">{ta('Admin')}</p>
            
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          {links.filter((link) => user?.role === 'agent' ? link.id === 'orders' : true).map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => onNavigate(link.id)}
              className={`pb-1 text-sm font-medium transition ${
                activeView === link.id ? 'border-b-2 border-brand-strong text-brand-strong' : 'border-b-2 border-transparent text-muted hover:text-brand-strong'
              }`}
            >
              {ta(link.label)}
            </button>
          ))}
          <a href="/" className="text-sm font-medium text-muted transition-colors hover:text-brand-strong">{ta('View shop')}</a>
          <select
            value={lang}
            onChange={(event) => setLang(event.target.value)}
            aria-label={ta('Language')}
            className="bg-transparent text-sm font-medium outline-none"
          >
            {languages.map((item) => (
              <option key={item.code} value={item.code}>{item.label}</option>
            ))}
          </select>
          <button type="button" onClick={logout} className="text-sm font-medium text-muted transition-colors hover:text-brand-strong">
            {ta('Log out')}
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
