import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getAuthGroupConfig, type AccountGroup } from './config';

const clients = new Map<AccountGroup, SupabaseClient>();

export function getAuthClient(group: AccountGroup): SupabaseClient | null {
  const existing = clients.get(group);
  if (existing) return existing;
  const config = getAuthGroupConfig(group);
  if (!config) return null;
  const client = createClient(config.url, config.anonKey, {
    auth: {
      storage: AsyncStorage,
      storageKey: `nzvedaz-mobile-${group}-auth`,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  });
  clients.set(group, client);
  return client;
}
