import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, LogOut, ArrowLeft } from 'lucide-react';
import SEO from '../../components/common/SEO';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import AdminBackdrop from '../../components/admin/AdminBackdrop';
import customerLoginImage from '../../assets/travel/customer-login.webp';

export default function UnauthorizedPage() {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/admin/login', { replace: true });
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="relative isolate flex min-h-screen items-center justify-center p-4">
      <AdminBackdrop image={customerLoginImage} variant="dark" />
      <SEO title="Unauthorized Access" />
      <div className="card-surface relative z-10 w-full max-w-md rounded-3xl border-white/60 bg-white/90 p-8 text-center shadow-soft backdrop-blur-md">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="mt-4 font-serif text-3xl font-semibold text-ink-900">
          Unauthorized Access
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-600">
          Your account{user?.email ? ` (${user.email})` : ''} is signed in, but is not registered as an active administrator in{' '}
          <code className="rounded bg-ivory-200 px-1.5 py-0.5 text-xs">public.admin_users</code>.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button type="button" onClick={handleSignOut} className="btn-primary">
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
          <Link to="/" className="btn-secondary">
            <ArrowLeft className="h-4 w-4" />
            Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
