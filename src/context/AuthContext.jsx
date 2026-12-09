import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { AuthContext } from './contexts';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [adminProfile, setAdminProfile] = useState(null);
  const [unauthorized, setUnauthorized] = useState(false);
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(Boolean(isSupabaseConfigured && supabase));

  const verifyAdminRecord = useCallback(async (authUser) => {
    if (!authUser || !supabase) {
      setAdminProfile(null);
      setUnauthorized(false);
      setAuthError('');
      return null;
    }

    const { data, error } = await supabase
      .from('admin_users')
      .select('*')
      .eq('user_id', authUser.id)
      .eq('is_active', true)
      .maybeSingle();

    if (error) {
      setAdminProfile(null);
      setUnauthorized(false);
      setAuthError(`Unable to verify administrator access: ${error.message}`);
      throw new Error(`Unable to verify administrator access: ${error.message}`);
    }

    if (!data) {
      setAdminProfile(null);
      setUnauthorized(true);
      setAuthError('');
      return null;
    }

    setAdminProfile(data);
    setUnauthorized(false);
    setAuthError('');
    return data;
  }, []);

  const recheckAdmin = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error) throw new Error(error.message);
      const session = data.session;
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      await verifyAdminRecord(currentUser);
    } catch (error) {
      setAuthError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [verifyAdminRecord]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return undefined;
    }

    let mounted = true;

    async function initAuth() {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw new Error(error.message);
        if (!mounted) return;
        const session = data.session;
        const currentUser = session?.user ?? null;
        setUser(currentUser);
        if (currentUser) {
          await verifyAdminRecord(currentUser);
        }
      } catch (error) {
        if (mounted) setAuthError(error.message);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    initAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (!currentUser) {
        setAdminProfile(null);
        setUnauthorized(false);
        setAuthError('');
        setLoading(false);
        return;
      }

      setLoading(true);
      window.setTimeout(async () => {
        if (!mounted) return;
        try {
          await verifyAdminRecord(currentUser);
        } catch (error) {
          if (mounted) setAuthError(error.message);
        } finally {
          if (mounted) setLoading(false);
        }
      }, 0);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [verifyAdminRecord]);

  const signIn = async (email, password) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.');
    }

    setAuthError('');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      throw new Error(error.message || 'Invalid email or password.');
    }

    const profile = await verifyAdminRecord(data.user);
    if (!profile) {
      throw new Error('This account is not listed as an active administrator in admin_users.');
    }

    return { user: data.user, adminProfile: profile };
  };

  const signOut = async () => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Supabase is not configured.');
    }
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(error.message || 'Unable to sign out.');
    setUser(null);
    setAdminProfile(null);
    setUnauthorized(false);
    setAuthError('');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        adminProfile,
        isAdmin: Boolean(user && adminProfile && !unauthorized),
        unauthorized,
        authError,
        loading,
        isConfigured: isSupabaseConfigured,
        signIn,
        signOut,
        recheckAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
