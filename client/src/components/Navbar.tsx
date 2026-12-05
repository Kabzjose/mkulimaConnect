import { useEffect, useState } from 'react';
import type { MouseEvent } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { House, LayoutDashboard, LogOut, Menu, Sprout, TrendingUp, X } from 'lucide-react';
import { useAuth } from '../context/auth-context';
import { getInitials } from '../utils/produce';

/** Sticky site navigation with desktop links, user role chip, and responsive mobile drawer. */
export default function Navbar() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const goToAbout = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setMobileOpen(false);
    if (location.pathname !== '/') navigate('/#about');
    window.setTimeout(() => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-[#edf5ea] text-forest'
        : 'text-[#526256] hover:bg-[#f5f8f3] hover:text-forest'
    }`;

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 text-base font-semibold transition-colors ${
      isActive
        ? 'bg-[#edf5ea] text-forest'
        : 'text-[#3a4a3f] hover:bg-[#f5f8f3]'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-[#e8efe5] bg-white/95 backdrop-blur-md market-site-nav">
      <div className="mx-auto flex h-[72px] max-w-[1180px] items-center justify-between gap-4 px-[5%] lg:px-0">
        <Link to="/" className="flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight text-forest">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#e9f2e8] text-leaf">
            <Sprout className="h-5 w-5" />
          </span>
          <span>
            Mkulima<span className="font-medium text-[#ff9d32]">Connect</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          <NavLink to="/" end className={navLinkClass}>
            <House className="h-4 w-4" />
            Home
          </NavLink>
          {!user && location.pathname === '/' && <a href="#about" onClick={goToAbout} className={navLinkClass({ isActive: false })}>About</a>}
          <NavLink to="/market-prices" className={navLinkClass}>
            <TrendingUp className="h-4 w-4" />
            Market prices
          </NavLink>
          {user && (
            <NavLink to="/dashboard" className={navLinkClass}>
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link
                to="/dashboard"
                className="flex items-center gap-2.5 rounded-full border border-[#e3ebe0] bg-[#f8faf6] py-1.5 pl-1.5 pr-3.5 transition-colors hover:border-[#c8d8c2]"
              >
                <span className="grid h-8 w-8 place-items-center rounded-full bg-forest font-display text-xs font-extrabold text-white">
                  {getInitials(user.name)}
                </span>
                <span className="text-sm font-semibold text-[#1c2f23]">{user.name}</span>
                <span className="rounded-full bg-[#e6f1e2] px-2.5 py-0.5 text-xs font-bold capitalize tracking-wide text-forest">
                  {user.role.toLowerCase()}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Log out"
                aria-label="Log out"
                className="grid h-10 w-10 place-items-center rounded-xl border border-[#e3ebe0] bg-white text-[#5d6c61] transition-colors hover:border-[#d3c2be] hover:bg-[#fff4f2] hover:text-[#a63d2c]"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-4 py-2 text-sm font-bold text-forest transition-colors hover:bg-[#f4f8f2]"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-forest px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#113020]"
              >
                Get started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="grid h-10 w-10 place-items-center rounded-xl border border-[#e2eae0] bg-[#f7faf5] text-forest md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#e8efe5] bg-white px-[5%] py-4 shadow-lg md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            <NavLink to="/" end className={mobileLinkClass}>
              <House className="h-4 w-4" />
              Home
            </NavLink>
            {!user && location.pathname === '/' && <a href="#about" onClick={goToAbout} className={mobileLinkClass({ isActive: false })}>About</a>}
            <NavLink to="/market-prices" className={mobileLinkClass}>
              <TrendingUp className="h-4 w-4" />
              Market prices
            </NavLink>
            {user && (
              <NavLink to="/dashboard" className={mobileLinkClass}>
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </NavLink>
            )}
          </nav>

          <div className="mt-4 border-t border-[#edf2ea] pt-4">
            {user ? (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-forest font-display text-xs font-extrabold text-white">
                    {getInitials(user.name)}
                  </span>
                  <div>
                    <p className="text-base font-bold text-[#17281e]">{user.name}</p>
                    <p className="text-xs font-semibold uppercase tracking-wider text-leaf">
                      {user.role} {user.location ? `• ${user.location}` : ''}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#e6d2ce] bg-[#fff6f4] px-3.5 py-2 text-sm font-bold text-[#a63d2c]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Log out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/login"
                  className="rounded-xl border border-[#d4dfd0] bg-white py-2.5 text-center text-sm font-bold text-forest"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-forest py-2.5 text-center text-sm font-bold text-white"
                >
                  Get started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
