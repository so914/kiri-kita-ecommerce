import { Menu, Search, ShoppingBag, User } from 'lucide-react';
import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import logo from '../assets/kirikita-logo.png';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { languages, useI18n } from '../context/I18nContext';
import { brand } from '../utils/brand';
import { categories } from '../utils/categories';

const linkClass = ({ isActive }) =>
  `text-sm font-medium transition-colors hover:text-brand-strong ${isActive ? 'text-brand-strong underline decoration-brand underline-offset-8' : 'text-muted'}`;

function ShopLayout() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const { lang, setLang, t, tCategory } = useI18n();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setCompact(latest > 24);
  });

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
      

      <motion.header className="sticky top-0 z-20 border-b border-[#eaeaea] bg-white">
        <motion.div
          animate={{ height: compact ? 66 : 82 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto flex max-w-screen-2xl items-center gap-4 px-3 sm:px-5 lg:gap-8 lg:px-6"
        >
          <button type="button" className="text-muted transition-colors hover:text-ink lg:hidden" onClick={() => setOpen(!open)} aria-label={t('nav.menu')} aria-expanded={open}>
            <Menu size={24} />
          </button>
          <Link to="/" aria-label={brand} className="shrink-0">
            <img src={logo} alt={brand} className={` transition-all duration-300 ${compact ? 'h-12 w-12' : 'h-16 w-16'}`} />
          </Link>

          <nav className="hidden items-center gap-6 lg:flex">
            <NavLink to="/" end className={linkClass}>{t('nav.shop')}</NavLink>
            {user ? <NavLink to="/commandes" className={linkClass}>{t('nav.orders')}</NavLink> : null}
            {user && (user.role === 'admin' || user.role === 'agent' || user.isAdmin) ? <NavLink to="/admin" className={linkClass}>{t('nav.admin')}</NavLink> : null}
          </nav>

          <form onSubmit={handleSearch} className="relative hidden flex-1 md:block">
            <Search size={16} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('home.search')}
              aria-label={t('home.search')}
              className="w-full border-b border-transparent bg-transparent py-2 pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-[#8b8781] focus:border-[#eaeaea]"
            />
          </form>

          <div className="ml-auto flex items-center gap-3 sm:gap-5">
            <select
              value={lang}
              onChange={(event) => setLang(event.target.value)}
              aria-label="Language"
              className="hidden bg-transparent text-sm font-medium outline-none lg:block"
            >
              {languages.map((item) => (
                <option key={item.code} value={item.code}>{item.label}</option>
              ))}
            </select>
            <Link to="/panier" className="relative transition-transform hover:-translate-y-0.5" aria-label={t('nav.cart', { count })}>
              <ShoppingBag size={20} strokeWidth={1.5} />
              {count > 0 ? (
                <span className="absolute -right-3 -top-3 flex h-5 min-w-5 items-center justify-center bg-brand-strong px-1 text-xs font-semibold text-white">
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
                <User size={20} strokeWidth={1.5} />
                <span className="hidden sm:inline">{t('nav.login')}</span>
              </Link>
            )}
          </div>
        </motion.div>

        {open ? (
          <div className="space-y-4 border-t border-line px-4 py-4 lg:hidden">
            <select
              value={lang}
              onChange={(event) => setLang(event.target.value)}
              aria-label={t('nav.language')}
              className="border-b border-[#eaeaea] bg-transparent py-2 text-sm font-medium outline-none"
            >
              {languages.map((item) => (
                <option key={item.code} value={item.code}>{item.label}</option>
              ))}
            </select>
            <form onSubmit={handleSearch}>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('home.search')}
                aria-label={t('home.search')}
                className="w-full bg-mist px-4 py-3 text-sm outline-none"
              />
            </form>
            <div className="flex flex-col gap-3" onClick={() => setOpen(false)}>
              <NavLink to="/" end className={linkClass}>{t('nav.shop')}</NavLink>
              {user ? <NavLink to="/commandes" className={linkClass}>{t('nav.orders')}</NavLink> : null}
              {user && (user.role === 'admin' || user.role === 'agent' || user.isAdmin) ? <NavLink to="/admin" className={linkClass}>{t('nav.admin')}</NavLink> : null}
              {!user ? <NavLink to="/inscription" className={linkClass}>{t('nav.register')}</NavLink> : null}
            </div>
          </div>
        ) : null}
      </motion.header>

      <main className="shop-main mx-auto w-full max-w-screen-2xl flex-1 px-3 py-8 sm:px-5 lg:px-6">
        <Outlet />
      </main>

      <footer className="border-t border-[#eaeaea] bg-[#fafafa] text-ink">
        <div className="mx-auto grid max-w-screen-2xl gap-10 px-3 py-12 sm:px-5 md:grid-cols-[1.4fr_1fr] lg:px-6">
          <div>
            <Link to="/" aria-label={brand} className="inline-block">
              <img src={logo} alt={brand} className="h-20 w-20" />
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-6 text-muted">{t('footer.text')}</p>
          </div>
          <div className="md:justify-self-end">
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-brand-strong">{t('footer.categories')}</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-8 gap-y-3 text-sm text-muted">
              {categories.filter((key) => key !== 'other').map((key) => (
                <li key={key}>
                  <Link to={`/?cat=${key}`} className="transition-colors hover:text-brand-strong">{tCategory(key)}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="border-t border-[#eaeaea] text-xs text-muted">
          <div className="mx-auto flex max-w-screen-2xl flex-col gap-3 px-3 py-5 text-center sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:text-left lg:px-6">
            <p>© 2026</p>
            <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2 sm:justify-end">
              <li><Link to="/mentions-legales" className="transition-colors hover:text-brand-strong">{t('footer.legal')}</Link></li>
              <li><Link to="/politique-de-confidentialite" className="transition-colors hover:text-brand-strong">{t('footer.privacy')}</Link></li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default ShopLayout;
