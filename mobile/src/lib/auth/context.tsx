import type { Session, User } from '@supabase/supabase-js';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';
import { SITE_URL } from '@/lib/api';
import { getAuthClient } from './client';
import { AUTH_GROUPS, getConfiguredGroups, type AccountGroup } from './config';
import { signInErrorMessage, signUpErrorMessage } from './errors';

type AuthResult =
  | { ok: true; message?: string; signedIn?: boolean }
  | { ok: false; message: string };

type AuthContextValue = {
  ready: boolean;
  sessions: Record<AccountGroup, Session | null>;
  configured: Record<AccountGroup, boolean>;
  signIn: (group: AccountGroup, email: string, password: string) => Promise<AuthResult>;
  signUp: (
    group: AccountGroup,
    input: { email: string; password: string; fullName: string; marketingOptIn: boolean },
  ) => Promise<AuthResult>;
  signOut: (group: AccountGroup) => Promise<void>;
  signOutAll: () => Promise<void>;
};

const initialSessions: Record<AccountGroup, Session | null> = {
  general: null,
  mentee: null,
};

const AuthContext = createContext<AuthContextValue | null>(null);

type LegacyUser = User & { confirmed_at?: string | null };

export function isConfirmedUser(user: User | null | undefined): boolean {
  if (!user) return false;
  return Boolean(user.email_confirmed_at || (user as LegacyUser).confirmed_at);
}

export function isConfirmedSession(session: Session | null | undefined): boolean {
  return isConfirmedUser(session?.user);
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [sessions, setSessions] = useState<Record<AccountGroup, Session | null>>(initialSessions);
  const [ready, setReady] = useState(false);
  const configured = useMemo(() => getConfiguredGroups(), []);

  useEffect(() => {
    let active = true;
    const unsubscribers: (() => void)[] = [];
    const applySession = (group: AccountGroup, session: Session | null) => {
      if (!active) return;
      if (session && !isConfirmedSession(session)) {
        setSessions((previous) => ({ ...previous, [group]: null }));
        // Do not await auth calls inside onAuthStateChange; defer cleanup and ignore failures.
        setTimeout(() => {
          const client = getAuthClient(group);
          if (client) void client.auth.signOut({ scope: 'local' }).catch(() => undefined);
        }, 0);
        return;
      }
      setSessions((previous) => ({ ...previous, [group]: session }));
    };

    const initialLoads = AUTH_GROUPS.map((group) => {
      const client = getAuthClient(group);
      if (!client) return Promise.resolve();
      const { data } = client.auth.onAuthStateChange((_event, session) => {
        applySession(group, session);
      });
      unsubscribers.push(() => data.subscription.unsubscribe());
      return client.auth
        .getSession()
        .then(({ data: sessionData }) => {
          applySession(group, sessionData.session);
        })
        .catch(() => undefined);
    });

    Promise.all(initialLoads)
      .then(() => {
        if (active) setReady(true);
      })
      .catch(() => {
        if (active) setReady(true);
      });

    return () => {
      active = false;
      for (const unsubscribe of unsubscribers) unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      ready,
      sessions,
      configured,
      async signIn(group, email, password) {
        const client = getAuthClient(group);
        if (!client) {
          return { ok: false, message: 'This account type is not configured in the app.' };
        }
        try {
          const { data, error } = await client.auth.signInWithPassword({
            email: email.trim(),
            password,
          });
          if (error) return { ok: false, message: signInErrorMessage(error) };
          if (!data.session) {
            return { ok: false, message: 'Could not start a session. Please try again.' };
          }
          if (!isConfirmedSession(data.session)) {
            await client.auth.signOut({ scope: 'local' }).catch(() => undefined);
            return {
              ok: false,
              message: 'Verify your email before signing in. Check your inbox for the verification link.',
            };
          }
          setSessions((previous) => ({ ...previous, [group]: data.session }));
          return { ok: true, signedIn: true };
        } catch (error) {
          return { ok: false, message: signInErrorMessage(error) };
        }
      },
      async signUp(group, input) {
        const client = getAuthClient(group);
        if (!client) {
          return { ok: false, message: 'This account type is not configured in the app.' };
        }
        try {
          const email = input.email.trim();
          const fullName = input.fullName.trim().replace(/\s+/g, ' ');
          const { data, error } = await client.auth.signUp({
            email,
            password: input.password,
            options: {
              emailRedirectTo: `${SITE_URL}/auth/callback?group=${group}&next=%2Fdashboard`,
              data: {
                full_name: fullName,
                account_group: group,
                ...(group === 'general' ? { marketing_opt_in: input.marketingOptIn } : {}),
              },
            },
          });
          if (error) {
            if (group === 'mentee') {
              return {
                ok: false,
                message:
                  'We could not create that account. Check your entry details, or create a General account.',
              };
            }
            return { ok: false, message: signUpErrorMessage(error) };
          }
          if (data.session) {
            if (!isConfirmedSession(data.session)) {
              await client.auth.signOut({ scope: 'local' }).catch(() => undefined);
            } else {
              setSessions((previous) => ({ ...previous, [group]: data.session }));
              return { ok: true, message: 'Account created and signed in.', signedIn: true };
            }
          }
          return {
            ok: true,
            message:
              'Verification email sent. Check your inbox and spam folder. If it does not arrive, wait a few minutes and try again.',
          };
        } catch (error) {
          return { ok: false, message: signUpErrorMessage(error) };
        }
      },
      async signOut(group) {
        const client = getAuthClient(group);
        if (client) await client.auth.signOut({ scope: 'local' }).catch(() => undefined);
        setSessions((previous) => ({ ...previous, [group]: null }));
      },
      async signOutAll() {
        await Promise.all(
          AUTH_GROUPS.map(async (group) => {
            const client = getAuthClient(group);
            if (client) await client.auth.signOut({ scope: 'local' }).catch(() => undefined);
          }),
        );
        setSessions(initialSessions);
      },
    }),
    [configured, ready, sessions],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}

export function sessionDisplayName(session: Session): string {
  const metadata = session.user.user_metadata as Record<string, unknown> | undefined;
  const fullName = typeof metadata?.full_name === 'string' ? metadata.full_name.trim() : '';
  return fullName || session.user.email?.split('@')[0] || 'Member';
}
