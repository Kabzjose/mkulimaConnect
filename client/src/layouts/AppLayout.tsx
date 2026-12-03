import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ShieldCheck, Sprout } from 'lucide-react';
import Navbar from '../components/Navbar';

/** Shared application shell with sticky Navbar, flexible content region, and multi-column footer. */
export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <div className="flex-1">{children}</div>

      <footer className="border-t border-[#e7eee4] bg-[#f8faf6] text-[#556459]">
        <div className="mx-auto grid max-w-[1180px] grid-cols-1 gap-10 px-[5%] py-12 sm:grid-cols-2 lg:grid-cols-4 lg:px-0">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 font-display text-lg font-extrabold text-forest">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#e6f1e3] text-leaf">
                <Sprout className="h-4 w-4" />
              </span>
              <span>
                Mkulima<span className="font-medium text-[#647868]">Connect</span>
              </span>
            </Link>
            <p className="mt-3 text-xs leading-relaxed text-[#6b7a6f]">
              Connecting Kenyan smallholder farmers directly with local buyers for fresher harvests and fairer farmgate returns.
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#dce6d7] bg-white px-3 py-1 text-[11px] font-semibold text-forest">
              <ShieldCheck className="h-3.5 w-3.5 text-leaf" />
              Direct farm-to-market platform
            </div>
          </div>

          <div>
            <h3 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#1c2f23]">
              Platform
            </h3>
            <ul className="mt-3 space-y-2.5 text-xs">
              <li>
                <Link to="/" className="transition-colors hover:text-forest">
                  Browse marketplace
                </Link>
              </li>
              <li>
                <Link to="/market-prices" className="transition-colors hover:text-forest">
                  County market prices
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="transition-colors hover:text-forest">
                  Farmer & buyer workspace
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#1c2f23]">
              Get Started
            </h3>
            <ul className="mt-3 space-y-2.5 text-xs">
              <li>
                <Link to="/register" className="transition-colors hover:text-forest">
                  Join as a farmer
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition-colors hover:text-forest">
                  Register as a buyer
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition-colors hover:text-forest">
                  Sign in to your account
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#1c2f23]">
              Active Regions
            </h3>
            <ul className="mt-3 space-y-2.5 text-xs">
              <li className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-leaf" />
                Murang’a & Central Highlands
              </li>
              <li className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-leaf" />
                Nakuru & Rift Valley
              </li>
              <li className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-leaf" />
                Nairobi & Kiambu Markets
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#e7eee4]">
          <div className="mx-auto flex max-w-[1180px] flex-col items-center justify-between gap-2 px-[5%] py-5 text-[11px] text-[#758478] sm:flex-row lg:px-0">
            <span>Growing stronger connections from farm to market.</span>
            <span>© {new Date().getFullYear()} MkulimaConnect. All rights reserved.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
