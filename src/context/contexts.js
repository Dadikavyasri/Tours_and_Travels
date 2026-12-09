import { createContext } from 'react';
import { DEFAULT_WEBSITE_SETTINGS } from '../config/demoContent';
import { isSupabaseConfigured } from '../lib/supabase';

export const SettingsContext = createContext({
  settings: DEFAULT_WEBSITE_SETTINGS,
  loading: true,
  fromDatabase: false,
  settingsError: '',
  settingsLoadFailed: false,
  isConfigured: isSupabaseConfigured,
  refreshSettings: async () => {},
});

export const AuthContext = createContext({
  user: null,
  adminProfile: null,
  isAdmin: false,
  unauthorized: false,
  authError: '',
  loading: true,
  isConfigured: isSupabaseConfigured,
  signIn: async () => {},
  signOut: async () => {},
  recheckAdmin: async () => {},
});

export const CustomerAuthContext = createContext({
  user: null,
  client: null,
  authError: '',
  loading: true,
  isConfigured: isSupabaseConfigured,
  signUp: async () => {},
  signIn: async () => {},
  sendPasswordReset: async () => {},
  updatePassword: async () => {},
  signOut: async () => {},
});

export const ToastContext = createContext({
  toast: {
    success: () => {},
    error: () => {},
    info: () => {},
  },
});
