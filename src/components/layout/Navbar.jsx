import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Compass, Menu, X, CalendarCheck, UserRound } from 'lucide-react';
import { useSettings } from '../../hooks/useSettings';
import { useCustomerAuth } from '../../hooks/useCustomerAuth';

const NAV_LINKS = [
  { label: 'Home', to: '/home' },
  { label: 'About', to: '/about' },
  { label: 'Destinations', to: '/destinations' },
  { label: 'Packages', to: '/packages' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Stories', to: '/stories' },
  { label: 'Contact', to: '/contact' },
];

export default function Navbar() {
  const { settings } = useSettings();
  const { user: customerUser } = useCustomerAuth();
  const [mobileMenuPath, setMobileMenuPath] = useState(null);
  const location = useLocation();
  const mobileOpen = mobileMenuPath === location.pathname;

  return (
    <header className="sticky top-0 z-40 h-20 border-b border-ivory-300/80 bg-ivory-50/95 backdrop-blur-md">
      <div className="container-page grid h-full grid-cols-[minmax(0,1fr)_auto] items-center gap-4 xl:grid-cols-[auto_minmax(0,1fr)_auto]">
        <Link to="/home" className="flex min-w-0 max-w-[20rem] items-center gap-3 focus:outline-none">
          {settings.logo_url ? (
            <img
              src={settings.logo_url}
              alt={`${settings.business_name} logo`}
              className="h-10 w-10 shrink-0 rounded-xl border border-ivory-300 object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-700 text-sand-400 shadow-sm">
              <Compass className="h-5 w-5" />
            </div>
          )}
          <div className="min-w-0 max-w-[16rem]">
            <span className="block truncate whitespace-nowrap font-serif text-base font-semibold leading-tight text-forest-800 sm:text-lg">
              {settings.business_name}
            </span>
            <span className="hidden max-w-full truncate whitespace-nowrap text-[10px] font-medium uppercase tracking-wider text-teal-700 2xl:block">
              {settings.tagline}
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main navigation" className="hidden min-w-0 items-center justify-center gap-1 xl:flex">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/home'}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-forest-50 text-forest-700 font-semibold'
                    : 'text-ink-700 hover:bg-ivory-200/70 hover:text-forest-700'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 xl:flex">
          <Link
            to={customerUser ? '/customer/dashboard' : '/customer/login'}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3 text-xs font-semibold text-forest-700 transition hover:bg-forest-50"
          >
            <UserRound className="h-4 w-4" />
            {customerUser ? 'My Account' : 'Traveller Sign In'}
          </Link>
          <Link to="/contact" className="btn-primary h-10 shrink-0 whitespace-nowrap px-4 py-0 text-xs">
            <CalendarCheck className="h-4 w-4" />
            Book Your Trip
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() =>
            setMobileMenuPath((prev) =>
              prev === location.pathname ? null : location.pathname
            )
          }
          className="inline-flex items-center justify-center rounded-xl border border-ivory-300 bg-white p-2.5 text-ink-900 hover:bg-ivory-200 xl:hidden"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="absolute inset-x-0 top-full border-t border-ivory-300 bg-ivory-50 xl:hidden">
          <nav aria-label="Mobile navigation" className="container-page flex flex-col gap-1 py-4">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/home'}
                onClick={() => setMobileMenuPath(null)}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-forest-700 text-ivory-50'
                      : 'text-ink-700 hover:bg-ivory-200'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-3 flex flex-col gap-2 border-t border-ivory-300 pt-3">
              <Link
                to={customerUser ? '/customer/dashboard' : '/customer/login'}
                onClick={() => setMobileMenuPath(null)}
                className="flex h-10 items-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-semibold text-forest-700 hover:bg-forest-50"
              >
                <UserRound className="h-4 w-4" />
                {customerUser ? 'My Traveller Account' : 'Traveller Sign In'}
              </Link>
              <Link
                to="/contact"
                onClick={() => setMobileMenuPath(null)}
                className="btn-primary w-full justify-center"
              >
                <CalendarCheck className="h-4 w-4" />
                Book Your Trip
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
