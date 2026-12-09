import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_WEBSITE_SETTINGS } from '../config/demoContent';
import { isSupabaseConfigured } from '../lib/supabase';
import { fetchWebsiteSettings } from '../services/settingsService';
import { SettingsContext } from './contexts';

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_WEBSITE_SETTINGS);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [fromDatabase, setFromDatabase] = useState(false);
  const [settingsError, setSettingsError] = useState('');
  const [settingsLoadFailed, setSettingsLoadFailed] = useState(false);

  const refreshSettings = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchWebsiteSettings();
      setSettings(result.data);
      setFromDatabase(result.fromDatabase);
      setSettingsLoadFailed(false);
      setSettingsError(
        result.fromDatabase
          ? ''
          : 'No website settings record exists in Supabase; replaceable sample settings are being shown.'
      );
    } catch (error) {
      setSettings(DEFAULT_WEBSITE_SETTINGS);
      setFromDatabase(false);
      setSettingsLoadFailed(true);
      setSettingsError(`Unable to load website settings: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;

    let active = true;
    fetchWebsiteSettings()
      .then((result) => {
        if (!active) return;
        setSettings(result.data);
        setFromDatabase(result.fromDatabase);
        setSettingsLoadFailed(false);
        setSettingsError(
          result.fromDatabase
            ? ''
            : 'No website settings record exists in Supabase; replaceable sample settings are being shown.'
        );
      })
      .catch((error) => {
        if (!active) return;
        setSettings(DEFAULT_WEBSITE_SETTINGS);
        setFromDatabase(false);
        setSettingsLoadFailed(true);
        setSettingsError(`Unable to load website settings: ${error.message}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <SettingsContext.Provider
      value={{
        settings,
        loading,
        fromDatabase,
        settingsError,
        settingsLoadFailed,
        isConfigured: isSupabaseConfigured,
        refreshSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}
