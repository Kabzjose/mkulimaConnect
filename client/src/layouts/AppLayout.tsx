import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, MapPin, ShieldCheck, Sprout } from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/auth-context';

function RouteScrollManager() {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0, left: 0 });
      return;
    }

    const targetId = decodeURIComponent(location.hash.slice(1));
    requestAnimationFrame(() => {
      const target = document.getElementById(targetId);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else window.scrollTo({ top: 0, left: 0 });
    });
  }, [location.pathname, location.search, location.hash, location.key]);

  return null;
}

/** Shared application shell with sticky Navbar, flexible content region, and multi-column footer. */
export default function AppLayout({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <RouteScrollManager />
      <Navbar />
      <div className="flex-1">{children}</div>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className="footer-brand">
              <span className="footer-brand-icon">
                <Sprout className="h-4 w-4" />
              </span>
              <span>
                Mkulima<span>Connect</span>
              </span>
            </Link>
            <p className="footer-description">
              Connecting Kenyan smallholder farmers directly with local buyers for fresher harvests and fairer farmgate returns.
            </p>
            <div className="footer-trust">
              <ShieldCheck className="h-4 w-4" />
              Direct farm-to-market platform
            </div>
            <Link to={user ? '/dashboard' : '/register'} className="footer-cta">{user ? 'Open your dashboard' : 'Join the community'} <ArrowUpRight className="h-4 w-4" /></Link>
          </div>

          <div>
            <h3 className="footer-heading">
              Platform
            </h3>
            <ul className="footer-links">
              <li>
                <Link to="/">
                  Browse marketplace
                </Link>
              </li>
              <li>
                <Link to="/market-prices">
                  County market prices
                </Link>
              </li>
              <li>
                <Link to="/dashboard">
                  Farmer & buyer workspace
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">
              {user ? 'Your workspace' : 'Get started'}
            </h3>
            <ul className="footer-links">
              {user ? (
                <>
                  <li><Link to="/dashboard">Open your workspace</Link></li>
                  <li><Link to="/">Browse the marketplace</Link></li>
                </>
              ) : (
                <>
                  <li><Link to="/register">Join as a farmer</Link></li>
                  <li><Link to="/register">Register as a buyer</Link></li>
                  <li><Link to="/login">Sign in to your account</Link></li>
                </>
              )}
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">
              Active Regions
            </h3>
            <ul className="footer-links">
              <li>
                <MapPin />
                Murang’a & Central Highlands
              </li>
              <li>
                <MapPin />
                Nakuru & Rift Valley
              </li>
              <li>
                <MapPin />
                Nairobi & Kiambu Markets
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <div>
            <span>Growing stronger connections from farm to market.</span>
            <span>© {new Date().getFullYear()} MkulimaConnect. All rights reserved.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
