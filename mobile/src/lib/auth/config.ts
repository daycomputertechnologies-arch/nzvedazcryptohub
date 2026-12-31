export const AUTH_GROUPS = ['general', 'mentee'] as const;
export type AccountGroup = (typeof AUTH_GROUPS)[number];

export type AuthGroupConfig = {
  group: AccountGroup;
  url: string;
  anonKey: string;
};

function validUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function getAuthGroupConfig(group: AccountGroup): AuthGroupConfig | null {
  const url =
    (group === 'general'
      ? process.env.EXPO_PUBLIC_GENERAL_SUPABASE_URL
      : process.env.EXPO_PUBLIC_MENTEE_SUPABASE_URL
    )?.trim() ?? '';
  const anonKey =
    (group === 'general'
      ? process.env.EXPO_PUBLIC_GENERAL_SUPABASE_ANON_KEY
      : process.env.EXPO_PUBLIC_MENTEE_SUPABASE_ANON_KEY
    )?.trim() ?? '';
  if (!url || !anonKey || !validUrl(url)) return null;
  return { group, url: url.replace(/\/+$/, ''), anonKey };
}

export function getConfiguredGroups(): Record<AccountGroup, boolean> {
  return {
    general: getAuthGroupConfig('general') !== null,
    mentee: getAuthGroupConfig('mentee') !== null,
  };
}
