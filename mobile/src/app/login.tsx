import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { ArrowRight, ExternalLink, LogIn, LogOut, ShieldCheck } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AuthGroupToggle } from '@/components/auth/AuthGroupToggle';
import { AuthNotice } from '@/components/auth/AuthNotice';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { BrandLogo } from '@/components/ui/Brand';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FormField } from '@/components/ui/FormField';
import { StackHeader } from '@/components/ui/Headers';
import { Screen } from '@/components/ui/Screen';
import { Colors, Spacing } from '@/constants/theme';
import { siteUrl } from '@/lib/api';
import type { AccountGroup } from '@/lib/auth/config';
import { sessionDisplayName, useAuth } from '@/lib/auth/context';
import { openExternal } from '@/lib/openExternal';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseGroup(value: unknown): AccountGroup {
  return value === 'mentee' ? 'mentee' : 'general';
}

function safeNextPath(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return null;
  return value;
}

type FieldErrors = Partial<Record<'email' | 'password', string>>;

export default function LoginScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ group?: string; next?: string }>();
  const { ready, sessions, configured, signIn, signOut } = useAuth();
  const next = safeNextPath(params.next);

  const [group, setGroup] = useState<AccountGroup>(() => parseGroup(params.group));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState<{ tone: 'error' | 'success' | 'info'; message: string } | null>(
    null,
  );
  const [submitting, setSubmitting] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const session = sessions[group];
  const groupConfigured = configured[group];

  const goAfterAuth = () => {
    router.replace((next ?? '/account') as Href);
  };

  const handleGroupChange = (value: AccountGroup) => {
    setGroup(value);
    setFieldErrors({});
    setNotice(null);
  };

  const validate = (): FieldErrors => {
    const errors: FieldErrors = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) errors.email = 'Enter your email address.';
    else if (!EMAIL_PATTERN.test(trimmedEmail)) errors.email = 'Enter a valid email address.';
    if (!password) errors.password = 'Enter your password.';
    else if (password.length < 8) errors.password = 'Password must be at least 8 characters.';
    return errors;
  };

  const handleSubmit = async () => {
    const errors = validate();
    setFieldErrors(errors);
    setNotice(null);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const result = await signIn(group, email, password);
      if (!result.ok) {
        setNotice({ tone: 'error', message: result.message });
        return;
      }
      goAfterAuth();
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut(group);
      setNotice({ tone: 'info', message: 'Signed out. You can log in with another account.' });
    } finally {
      setSigningOut(false);
    }
  };

  const openForgotPassword = () => {
    const query = `group=${group}${next ? `&next=${encodeURIComponent(next)}` : ''}`;
    openExternal(siteUrl(`/forgot-password?${query}`));
  };

  const openRegister = () => {
    router.replace({
      pathname: '/register',
      params: { group, ...(next ? { next } : {}) },
    });
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <StackHeader title="Log in" subtitle="NZVEDAZ account" />

      <View style={styles.brandRow}>
        <BrandLogo size={46} />
        <View style={styles.brandText}>
          <AppText variant="h2">Welcome back</AppText>
          <AppText variant="small" color={Colors.textSecondary}>
            Access your NZVEDAZ account on this device.
          </AppText>
        </View>
      </View>

      <Card style={styles.card}>
        <AuthGroupToggle group={group} onChange={handleGroupChange} />

        {!groupConfigured ? (
          <AuthNotice
            tone="error"
            message="This account type is not available in this version of the app."
          />
        ) : null}

        {!ready ? (
          <AppText variant="small" color={Colors.textMuted}>
            Checking your session…
          </AppText>
        ) : session ? (
          <View style={styles.signedIn}>
            <View style={styles.signedInHeader}>
              <View style={styles.signedInIcon}>
                <ShieldCheck color={Colors.positive} size={22} />
              </View>
              <View style={styles.signedInText}>
                <Badge
                  label={group === 'mentee' ? 'Mentee signed in' : 'General signed in'}
                  tone="positive"
                />
                <AppText variant="h3" numberOfLines={1}>
                  {sessionDisplayName(session)}
                </AppText>
                <AppText variant="caption" color={Colors.textMuted} numberOfLines={1}>
                  {session.user.email ?? 'Email unavailable'}
                </AppText>
              </View>
            </View>
            {notice ? <AuthNotice tone={notice.tone} message={notice.message} /> : null}
            <Button title="Continue" icon={ArrowRight} iconPosition="right" fullWidth onPress={goAfterAuth} />
            <Button
              title="Sign out of this account"
              variant="secondary"
              icon={LogOut}
              fullWidth
              loading={signingOut}
              onPress={handleSignOut}
            />
          </View>
        ) : (
          <>
            <AppText variant="small" color={Colors.textSecondary}>
              {group === 'mentee'
                ? 'For paid Academy mentees. Use the email from your enrolment.'
                : 'Use your General account for public lessons and account features.'}
            </AppText>

            {notice ? <AuthNotice tone={notice.tone} message={notice.message} /> : null}

            <FormField
              label="Email"
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              error={fieldErrors.email}
              editable={!submitting}
            />

            <FormField
              label="Password"
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
              placeholder="At least 8 characters"
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="current-password"
              textContentType="password"
              error={fieldErrors.password}
              editable={!submitting}
              returnKeyType="go"
              onSubmitEditing={handleSubmit}
            />

            <Button
              title="Log in"
              icon={LogIn}
              fullWidth
              loading={submitting}
              disabled={!groupConfigured}
              onPress={handleSubmit}
            />

            <View style={styles.linkRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Forgot password"
                hitSlop={8}
                onPress={openForgotPassword}
                style={styles.linkButton}>
                <AppText variant="smallStrong" color={Colors.teal}>
                  Forgot password?
                </AppText>
                <ExternalLink color={Colors.teal} size={14} />
              </Pressable>
              <AppText variant="caption" color={Colors.textMuted}>
                Password recovery opens on the website.
              </AppText>
            </View>

            <View style={styles.divider} />

            <View style={styles.switchBlock}>
              <AppText variant="small" color={Colors.textSecondary}>
                New to NZVEDAZ?
              </AppText>
              <Button
                title="Create account"
                variant="secondary"
                fullWidth
                onPress={openRegister}
              />
            </View>
          </>
        )}
      </Card>

      <AppText variant="caption" color={Colors.textMuted} align="center" style={styles.footnote}>
        Sessions are stored on this device. Use the same account on
        nzvedazcryptohub.io.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  brandText: {
    flex: 1,
    gap: 2,
  },
  card: {
    gap: Spacing.md + 2,
    padding: Spacing.lg,
  },
  signedIn: {
    gap: Spacing.md,
  },
  signedInHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  signedInIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.positiveSoft,
  },
  signedInText: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
  linkRow: {
    gap: 3,
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingVertical: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
  },
  switchBlock: {
    gap: Spacing.sm,
  },
  footnote: {
    marginTop: Spacing.lg,
    lineHeight: 17,
  },
});
