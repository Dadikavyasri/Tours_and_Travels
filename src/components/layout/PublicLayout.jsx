import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import { FloatingWhatsAppButton } from '../common/WhatsAppButton';
import { useSettings } from '../../hooks/useSettings';

export default function PublicLayout() {
  const { settingsError } = useSettings();

  return (
    <div className="flex min-h-screen flex-col bg-ivory-100 text-ink-900">
      <Navbar />
      {settingsError && (
        <div role="alert" className="border-b border-amber-300 bg-amber-50 px-4 py-3 text-center text-sm text-amber-900">
          {settingsError}
        </div>
      )}
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <FloatingWhatsAppButton />
    </div>
  );
}
