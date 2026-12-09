import { useCallback, useEffect, useRef, useState } from 'react';
import { CustomerAuthContext } from './contexts';
import {
  customerSessionSupabase,
  customerSupabase,
  isSupabaseConfigured,
} from '../lib/supabase';

const configuredClients = [
  customerSupabase,
  customerSessionSupabase,
].filter(Boolean);

function authErrorMessage(error) {
  const message = error?.message || 'Authentication failed. Please try again.';
  const code = error?.code || '';

  if (code === 'email_not_confirmed' || /email not confirmed/i.test(message)) {
    return 'Please verify your email address using the confirmation link before signing in.';
  }
  if (code === 'invalid_credentials' || /invalid login credentials/i.test(message)) {
    return 'The email address or password is incorrect.';
  }
  return message;
}

async function assertCustomerAccount(authClient, authUser) {
  const { data: administrator, error } = await authClient
    .from('admin_users')
    .select('user_id')
    .eq('user_id', authUser.id)
    .maybeSingle();

  if (error) {
    throw new Error(`Unable to verify customer account access: ${error.message}`);
  }
  if (administrator) {
    throw new Error('This account belongs to an administrator. Please use the separate admin sign-in.');
  }
}

export function CustomerAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [client, setClient] = useState(customerSupabase);
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(Boolean(isSupabaseConfigured));
  const activeClient = useRef(customerSupabase);
  const checkingClient = useRef(null);

  useEffect(() => {
    if (!isSupabaseConfigured || configuredClients.length === 0) {
      return undefined;
    }

    let active = true;
    const subscriptions = configuredClients.map((authClient) =>
      authClient.auth.onAuthStateChange((event, session) => {
        if (!active) return;
        if (session?.user) {
          activeClient.current = authClient;
          setClient(authClient);
          if (checkingClient.current === authClient) return;
          if (event === 'SIGNED_IN' || event === 'PASSWORD_RECOVERY') {
            setUser(null);
            setLoading(true);
            window.setTimeout(async () => {
              if (!active) return;
              try {
                await assertCustomerAccount(authClient, session.user);
                if (active) {
                  setAuthError('');
                  setUser(session.user);
                }
              } catch (error) {
                if (active) {
                  activeClient.current = null;
                  setUser(null);
                  setAuthError(error.message);
                }
                const { error: signOutError } = await authClient.auth.signOut({ scope: 'local' });
                if (signOutError && active) {
                  setAuthError(`${error.message} Unable to clear the recovery session: ${signOutError.message}`);
                }
              } finally {
                if (active) setLoading(false);
              }
            }, 0);
          } else {
            setAuthError('');
            setUser(session.user);
          }
        } else if (activeClient.current === authClient) {
          setUser(null);
        }
      })
    );

    async function restoreSession() {
      try {
        const sessions = await Promise.all(
          configuredClients.map(async (authClient) => {
            const { data, error } = await authClient.auth.getSession();
            if (error) throw error;
            return { authClient, session: data.session };
          })
        );
        if (!active) return;

        const savedSession = sessions.find(({ authClient: candidate, session }) =>
          candidate === customerSupabase && session
        ) || sessions.find(({ session }) => session);

        if (savedSession) {
          activeClient.current = savedSession.authClient;
          setClient(savedSession.authClient);
          try {
            await assertCustomerAccount(savedSession.authClient, savedSession.session.user);
            if (active) setUser(savedSession.session.user);
          } catch (error) {
            activeClient.current = null;
            const { error: signOutError } = await savedSession.authClient.auth.signOut({ scope: 'local' });
            if (signOutError) throw new Error(`${error.message} Unable to clear the session: ${signOutError.message}`);
            throw error;
          }
          const otherSession = sessions.find(
            ({ authClient: candidate, session }) =>
              candidate !== savedSession.authClient && session
          );
          if (otherSession) {
            const { error } = await otherSession.authClient.auth.signOut({ scope: 'local' });
            if (error) throw error;
          }
        }
      } catch (error) {
        if (active) setAuthError(`Unable to restore your customer session: ${error.message}`);
      } finally {
        if (active) setLoading(false);
      }
    }

    restoreSession();
    return () => {
      active = false;
      subscriptions.forEach(({ data }) => data.subscription.unsubscribe());
    };
  }, []);

  const requireConfigured = useCallback(() => {
    if (!isSupabaseConfigured || !customerSupabase || !customerSessionSupabase) {
      throw new Error(
        'Customer accounts are unavailable until VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY are configured.'
      );
    }
  }, []);

  const signUp = useCallback(async ({ fullName, email, mobileNumber, password }) => {
    requireConfigured();
    setAuthError('');
    checkingClient.current = customerSupabase;
    try {
      const { data, error } = await customerSupabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName, mobile_number: mobileNumber },
          emailRedirectTo: `${window.location.origin}/customer/login?verified=1`,
        },
      });

      if (error) throw new Error(authErrorMessage(error));
      if (data.session) {
        await assertCustomerAccount(customerSupabase, data.user);
        activeClient.current = customerSupabase;
        setClient(customerSupabase);
        setUser(data.user);
      }
      return { user: data.user, requiresEmailConfirmation: !data.session };
    } catch (error) {
      activeClient.current = null;
      const { error: signOutError } = await customerSupabase.auth.signOut({ scope: 'local' });
      if (signOutError) {
        throw new Error(`${error.message} Unable to clear the session: ${signOutError.message}`);
      }
      throw error;
    } finally {
      checkingClient.current = null;
    }
  }, [requireConfigured]);

  const signIn = useCallback(async (email, password, rememberMe) => {
    requireConfigured();
    setAuthError('');
    const targetClient = rememberMe ? customerSupabase : customerSessionSupabase;
    const otherClient = rememberMe ? customerSessionSupabase : customerSupabase;
    activeClient.current = targetClient;
    checkingClient.current = targetClient;

    try {
      const { error: clearError } = await otherClient.auth.signOut({ scope: 'local' });
      if (clearError) throw new Error(authErrorMessage(clearError));

      const { data, error } = await targetClient.auth.signInWithPassword({ email, password });
      if (error) throw new Error(authErrorMessage(error));

      try {
        await assertCustomerAccount(targetClient, data.user);
      } catch (accountError) {
        activeClient.current = null;
        const { error: signOutError } = await targetClient.auth.signOut({ scope: 'local' });
        setUser(null);
        if (signOutError) {
          throw new Error(`${accountError.message} Unable to clear the session: ${signOutError.message}`);
        }
        throw accountError;
      }

      setClient(targetClient);
      setUser(data.user);
      return data.user;
    } finally {
      checkingClient.current = null;
    }
  }, [requireConfigured]);

  const sendPasswordReset = useCallback(async (email) => {
    requireConfigured();
    setAuthError('');
    const { error } = await customerSupabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/customer/reset-password`,
    });
    if (error) throw new Error(authErrorMessage(error));
  }, [requireConfigured]);

  const updatePassword = useCallback(async (password) => {
    if (!activeClient.current || !user) {
      throw new Error('Open the password-reset link from your email before choosing a new password.');
    }
    await assertCustomerAccount(activeClient.current, user);
    const { data, error } = await activeClient.current.auth.updateUser({ password });
    if (error) throw new Error(authErrorMessage(error));
    setUser(data.user);
    return data.user;
  }, [user]);

  const signOut = useCallback(async () => {
    setAuthError('');
    activeClient.current = null;
    const results = await Promise.all(
      configuredClients.map((authClient) => authClient.auth.signOut({ scope: 'local' }))
    );
    const failure = results.find(({ error }) => error)?.error;
    setUser(null);
    setClient(customerSupabase);
    if (failure) throw new Error(authErrorMessage(failure));
  }, []);

  return (
    <CustomerAuthContext.Provider
      value={{
        user,
        client,
        authError,
        loading,
        isConfigured: isSupabaseConfigured,
        signUp,
        signIn,
        sendPasswordReset,
        updatePassword,
        signOut,
      }}
    >
      {children}
    </CustomerAuthContext.Provider>
  );
}
