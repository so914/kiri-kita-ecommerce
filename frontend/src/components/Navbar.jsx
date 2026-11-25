import { useAuth } from '../context/AuthContext';
import { languages, useI18n } from '../context/I18nContext';
import { brand } from '../utils/brand';

const links = [
  { id: 'home', label: 'Dashboard' },
  { id: 'users', label: 'Users' },
  { id: 'products', label: 'Products' },
  { id: 'storefront', label: 'Storefront' },
  { id: 'orders', label: 'Orders' },
];

function Navbar({ activeView, onNavigate }) {
  const { logout } = useAuth();
  const { lang, setLang, ta } = useI18n();

  return (
    <nav className="sticky top-0 z-10 border-b border-line bg-white">
      <div className="mx-auto flex max-w-screen-2xl flex-col gap-3 px-3 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between lg:px-6">
        <div className="flex items-baseline gap-3">
          <p className="heading text-xl">{brand}</p>
          <p className="text-sm text-muted">{ta('Admin')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          {links.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => onNavigate(link.id)}
              className={`pb-1 text-sm font-medium transition ${
                activeView === link.id ? 'border-b-2 border-ink text-ink' : 'border-b-2 border-transparent text-muted hover:text-ink'
              }`}
            >
              {ta(link.label)}
            </button>
          ))}
          <a href="/" className="text-sm font-medium text-muted hover:text-ink">{ta('View shop')}</a>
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
          <button type="button" onClick={logout} className="text-sm font-medium text-accent hover:underline">
            {ta('Log out')}
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
