import { LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="36" height="36" rx="9" fill="#4E122C" />
      <circle cx="18" cy="14" r="4" fill="#E6A83A" />
      <path d="M16 18.5H20V27H16V18.5Z" fill="#FFFFFF" />
    </svg>
  );
}

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    navigate('/login');
  };

  const linkStyle = (active: boolean) =>
    `py-1.5 text-sm font-medium border-b-2 transition-colors ${
      active
        ? 'border-[#4E122C] text-[#4E122C] font-semibold'
        : 'border-transparent text-zinc-600 hover:text-zinc-900 hover:border-zinc-300'
    }`;

  const routeLinks =
    user?.role === 'admin'
      ? [
          { to: '/admin', label: 'Overview' },
          { to: '/admin/nominations', label: 'Nominations' },
          { to: '/admin/awards', label: 'Awards' },
          { to: '/admin/users', label: 'Users' },
          { to: '/', label: 'Public Portal' },
        ]
      : user
        ? [
            { to: '/', label: 'Awards' },
            { to: '/dashboard', label: 'Dashboard' },
            { to: '/nominate', label: 'Nominate' },
            { to: '/my-nominations', label: 'My Nominations' },
          ]
        : [{ to: '/', label: 'Categories' }];

  const sectionAnchors = !user
    ? [
        { href: '/#how-it-works', label: 'How It Works' },
        { href: '/#faq', label: 'FAQ' },
      ]
    : [];

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md">
      <section className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
        <Link to="/" className="flex items-center gap-3">
          <BrandMark />
          <span className="leading-tight">
            <strong className="block text-[15px] font-bold tracking-tight text-zinc-900">
              OCAI Awards 2026
            </strong>
            <small className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
              IdiaOne Events
            </small>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
          {routeLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/' || link.to === '/admin'}
              className={({ isActive }) =>
                linkStyle(
                  link.to === '/' ? isActive && !hash : isActive
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
          {sectionAnchors.map((item) => {
            const targetHash = item.href.slice(1);
            return (
              <Link
                key={item.href}
                to={item.href}
                className={linkStyle(pathname === '/' && hash === targetHash)}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <aside className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <span className="inline-flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-1.5 text-xs text-zinc-700">
                <strong className="font-semibold text-zinc-900">{user.fullName}</strong>
                {user.role === 'admin' && (
                  <span className="rounded-full bg-[#4E122C] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                    Admin
                  </span>
                )}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-700 ring-1 ring-zinc-200 hover:bg-zinc-50 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-2 py-1.5 text-sm font-semibold text-zinc-700 hover:text-[#4E122C] transition-colors"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-[#4E122C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3A0C20] transition-colors"
              >
                Register
              </Link>
            </>
          )}
        </aside>

        <button
          type="button"
          aria-label="Toggle navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="md:hidden rounded-lg p-2 text-zinc-600 hover:bg-zinc-100"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </section>

      {menuOpen && (
        <nav
          aria-label="Mobile"
          className="bg-white px-4 py-3 md:hidden space-y-1 ring-1 ring-zinc-200/80"
        >
          {routeLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/' || link.to === '/admin'}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive
                    ? 'bg-[#F7EFF2] text-[#4E122C] font-semibold'
                    : 'text-zinc-700 hover:bg-zinc-50'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          {sectionAnchors.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              onClick={() => setMenuOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
            >
              {item.label}
            </Link>
          ))}
          <footer className="pt-3 flex items-center justify-between gap-2">
            {user ? (
              <>
                <span className="text-xs text-zinc-600">
                  {user.fullName}
                  {user.role === 'admin' ? ' (Admin)' : ''}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-full ring-1 ring-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-800"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 text-center rounded-full ring-1 ring-zinc-200 py-2 text-sm font-semibold text-zinc-800"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 text-center rounded-full bg-[#4E122C] py-2 text-sm font-semibold text-white"
                >
                  Register
                </Link>
              </>
            )}
          </footer>
        </nav>
      )}
    </header>
  );
}
