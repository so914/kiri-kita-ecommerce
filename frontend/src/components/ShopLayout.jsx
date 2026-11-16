import { Menu, Search, ShoppingBag, User } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { languages, useI18n } from '../context/I18nContext';
import { brand } from '../utils/brand';
import { categories } from '../utils/categories';

const linkClass = ({ isActive }) =>
  `text-sm font-medium transition hover:text-ink ${isActive ? 'text-ink underline underline-offset-8' : 'text-muted'}`;

function ShopLayout() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const { lang, setLang, t, tCategory } = useI18n();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const handleSearch = (event) => {
    event.preventDefault();
    navigate(query.trim() ? `/?q=${encodeURIComponent(query.trim())}` : '/');
    setOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-ink">
      

      <header className="sticky top-0 z-20 border-b border-line bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-4 sm:px-6 lg:gap-8 lg:px-8">
          <button type="button" className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
            <Menu size={24} />
          </button>
          <Link to="/" className="heading text-2xl">{brand}</Link>

          <nav className="hidden items-center gap-6 lg:flex">
            <NavLink to="/" end className={linkClass}>{t('nav.shop')}</NavLink>
            {user ? <NavLink to="/commandes" className={linkClass}>{t('nav.orders')}</NavLink> : null}
          </nav>

          <form onSubmit={handleSearch} className="relative hidden flex-1 md:block">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('home.search')}
              className="w-full bg-mist py-3 pl-11 pr-4 text-sm outline-none"
            />
          </form>

          <div className="ml-auto flex items-center gap-4">
            <select
              value={lang}
              onChange={(event) => setLang(event.target.value)}
              aria-label="Language"
              className="bg-transparent text-sm font-medium outline-none"
            >
              {languages.map((item) => (
                <option key={item.code} value={item.code}>{item.label}</option>
              ))}
            </select>
            <Link to="/panier" className="relative" aria-label={t('nav.cart', { count })}>
              <ShoppingBag size={22} />
              {count > 0 ? (
                <span className="absolute -right-3 -top-3 flex h-5 min-w-5 items-center justify-center bg-ink px-1 text-xs font-semibold text-white">
                  {count}
                </span>
              ) : null}
            </Link>
            {user ? (
              <button type="button" onClick={handleLogout} className="text-sm font-medium text-muted hover:text-ink">
                {t('nav.logout')}
              </button>
            ) : (
              <Link to="/connexion" className="flex items-center gap-2 text-sm font-medium" aria-label={t('nav.login')}>
                <User size={22} />
                <span className="hidden sm:inline">{t('nav.login')}</span>
              </Link>
            )}
          </div>
        </div>

        {open ? (
          <div className="space-y-4 border-t border-line px-4 py-4 lg:hidden">
            <form onSubmit={handleSearch}>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('home.search')}
                className="w-full bg-mist px-4 py-3 text-sm outline-none"
              />
            </form>
            <div className="flex flex-col gap-3" onClick={() => setOpen(false)}>
              <NavLink to="/" end className={linkClass}>{t('nav.shop')}</NavLink>
              {user ? <NavLink to="/commandes" className={linkClass}>{t('nav.orders')}</NavLink> : null}
              {!user ? <NavLink to="/inscription" className={linkClass}>{t('nav.register')}</NavLink> : null}
            </div>
          </div>
        ) : null}
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Outlet />
      </main>

      <footer className="bg-ink text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[2fr_1fr] lg:px-8">
          <div>
            <p className="heading text-2xl">{brand}</p>
            <p className="mt-3 max-w-sm text-sm text-white/60">{t('footer.text')}</p>
          </div>
          <div>
            <p className="text-sm font-semibold">{t('footer.categories')}</p>
            <ul className="mt-4 space-y-2 text-sm text-white/60">
              {categories.filter((key) => key !== 'other').map((key) => (
                <li key={key}>
                  <Link to={`/?cat=${key}`} className="hover:text-white">{tCategory(key)}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-5 px-4  text-xs text-white/40">
          Kiri Kita © 2026. Tous droits réservés.
        </div>
      </footer>
    </div>
  );
}

export default ShopLayout;
