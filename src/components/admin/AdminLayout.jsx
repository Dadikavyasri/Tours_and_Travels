import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  Inbox,
  Image as ImageIcon,
  Settings,
  BarChart3,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Compass,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useSettings } from '../../hooks/useSettings';
import { useToast } from '../../hooks/useToast';
import AdminBackdrop from './AdminBackdrop';
import customerDashboardImage from '../../assets/travel/customer-dashboard.webp';
import pagePackagesImage from '../../assets/travel/page-packages.webp';
import pageContactImage from '../../assets/travel/page-contact.webp';
import pageGalleryImage from '../../assets/travel/page-gallery.webp';
import pageAboutImage from '../../assets/travel/page-about.webp';
import pageDestinationsImage from '../../assets/travel/page-destinations.webp';

const ADMIN_PAGE_BACKGROUNDS = [
  { path: '/admin', exact: true, image: customerDashboardImage },
  { path: '/admin/packages', image: pagePackagesImage },
  { path: '/admin/enquiries', image: pageContactImage },
  { path: '/admin/gallery', image: pageGalleryImage },
  { path: '/admin/settings', image: pageAboutImage },
  { path: '/admin/analytics', image: pageDestinationsImage },
];

const ADMIN_NAV = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Tour Packages', to: '/admin/packages', icon: Briefcase },
  { label: 'Enquiries', to: '/admin/enquiries', icon: Inbox },
  { label: 'Photo Gallery', to: '/admin/gallery', icon: ImageIcon },
  { label: 'Content & Settings', to: '/admin/settings', icon: Settings },
  { label: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
];

function AdminSidebar({ businessName, onClose, onLogout }) {
  return (
    <div className="flex h-full flex-col justify-between border-r border-ivory-300 bg-white/90 backdrop-blur-md">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-ivory-200 px-5">
          <Link to="/admin" className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest-700 text-sand-400">
              <Compass className="h-5 w-5 shrink-0" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate whitespace-nowrap font-serif text-sm font-semibold leading-tight text-forest-800">
                {businessName}
              </p>
              <p className="truncate whitespace-nowrap text-[10px] font-semibold uppercase tracking-wider text-teal-700">
                Admin Console
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-500 hover:bg-ivory-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Admin navigation" className="space-y-1 p-3">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-forest-700 text-ivory-50 shadow-sm'
                      : 'text-ink-700 hover:bg-ivory-100 hover:text-forest-700'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-ivory-200 p-4 space-y-2">
        <Link
          to="/home"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2 text-xs font-semibold text-ink-700 hover:border-forest-700 hover:text-forest-700"
        >
          <span>View Public Website</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const { adminProfile, user, signOut } = useAuth();
  const { settings, settingsError } = useSettings();
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const pageBackground =
    ADMIN_PAGE_BACKGROUNDS.find(({ path, exact }) =>
      exact ? location.pathname === path : location.pathname.startsWith(path)
    )?.image || pageDestinationsImage;

  const handleLogout = async () => {
    try {
      await signOut();
      toast.info('Signed out of the admin dashboard.');
      navigate('/admin/login', { replace: true });
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="admin-glass relative isolate flex min-h-screen bg-ivory-100 text-ink-900">
      <AdminBackdrop key={pageBackground} image={pageBackground} />

      {/* Desktop Sidebar */}
      <aside className="relative z-10 hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">
          <AdminSidebar
            businessName={settings.business_name}
            onClose={() => setSidebarOpen(false)}
            onLogout={handleLogout}
          />
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-ink-900/50 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-full">
            <AdminSidebar
              businessName={settings.business_name}
              onClose={() => setSidebarOpen(false)}
              onLogout={handleLogout}
            />
          </div>
        </div>
      )}

      {/* Main Content Column */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-ivory-300 bg-white/80 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-ivory-300 p-2 text-ink-700 hover:bg-ivory-100 lg:hidden"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-xs font-semibold uppercase tracking-widest text-ink-400">
              Agency Management
            </span>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileMenuOpen((p) => !p)}
              className="flex items-center gap-2.5 rounded-full border border-ivory-300 bg-ivory-50 px-3 py-1.5 text-left hover:bg-ivory-200/70"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-forest-700 text-xs font-bold text-ivory-50">
                {(adminProfile?.full_name || user?.email || 'A')[0].toUpperCase()}
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-semibold text-ink-900 leading-tight">
                  {adminProfile?.full_name || 'Administrator'}
                </p>
                <p className="text-[11px] text-ink-500 leading-tight">{user?.email}</p>
              </div>
              <ChevronDown className="h-4 w-4 text-ink-500" />
            </button>

            {profileMenuOpen && (
              <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-ivory-300 bg-white p-2 shadow-soft">
                <Link
                  to="/admin/settings"
                  onClick={() => setProfileMenuOpen(false)}
                  className="block rounded-xl px-3 py-2 text-xs font-medium text-ink-700 hover:bg-ivory-100"
                >
                  Content &amp; Settings
                </Link>
                <Link
                  to="/home"
                  onClick={() => setProfileMenuOpen(false)}
                  className="block rounded-xl px-3 py-2 text-xs font-medium text-ink-700 hover:bg-ivory-100"
                >
                  Public Website
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {settingsError && (
            <div role="alert" className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              {settingsError}
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
