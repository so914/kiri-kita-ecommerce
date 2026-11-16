import { useAuth } from '../context/AuthContext';
import { brand } from '../utils/brand';

const links = [
  { id: 'home', label: 'Dashboard' },
  { id: 'users', label: 'Users' },
  { id: 'products', label: 'Products' },
  { id: 'orders', label: 'Orders' },
];

function Navbar({ activeView, onNavigate }) {
  const { logout } = useAuth();

  return (
    <nav className="sticky top-0 z-10 border-b border-line bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-baseline gap-3">
          <p className="heading text-xl">{brand}</p>
          <p className="text-sm text-muted">Admin</p>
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
              {link.label}
            </button>
          ))}
          <a href="/" className="text-sm font-medium text-muted hover:text-ink">View shop</a>
          <button type="button" onClick={logout} className="text-sm font-medium text-accent hover:underline">
            Log out
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
