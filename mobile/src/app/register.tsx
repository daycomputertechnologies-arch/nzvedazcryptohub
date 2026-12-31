import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { ArrowRight, Check, MailCheck, UserPlus } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AuthGroupToggle } from '@/components/auth/AuthGroupToggle';
import { AuthNotice } from '@/components/auth/AuthNotice';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FormField } from '@/components/ui/FormField';
import { StackHeader } from '@/components/ui/Headers';
import { Screen } from '@/components/ui/Screen';
import { Colors, Radius, Spacing } from '@/constants/theme';
import type { AccountGroup } from '@/lib/auth/config';
import { useAuth } from '@/lib/auth/context';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseGroup(value: unknown): AccountGroup {
  return value === 'mentee' ? 'mentee' : 'general';
}

function safeNextPath(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return null;
  return value;
}

type FieldKey = 'fullName' | 'email' | 'password' | 'confirmPassword';
type FieldErrors = Partial<Record<FieldKey, string>>;

export default function RegisterScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ group?: string; next?: string }>();
  const { configured, signUp } = useAuth();
  const next = safeNextPath(params.next);

  const [group, setGroup] = useState<AccountGroup>(() => parseGroup(params.group));
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState<{ tone: 'error' | 'success' | 'info'; message: string } | null>(
    null,
  );
  const [submitting, setSubmitting] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);

  const groupConfigured = configured[group];

  const goAfterAuth = () => {
    router.replace((next ?? '/account') as Href);
  };

  const handleGroupChange = (value: AccountGroup) => {
    setGroup(value);
    setFieldErrors({});
    setNotice(null);
    setPendingEmail(null);
    if (value === 'mentee') setMarketingOptIn(false);
  };

  const clearFieldError = (key: FieldKey) => {
    if (fieldErrors[key]) setFieldErrors((previous) => ({ ...previous, [key]: undefined }));
  };

  const validate = (): FieldErrors => {
    const errors: FieldErrors = {};
    const trimmedName = fullName.trim().replace(/\s+/g, ' ');
    const trimmedEmail = email.trim();
    if (trimmedName.length < 2) errors.fullName = 'Enter your full name.';
    else if (trimmedName.length > 100) errors.fullName = 'Name must be 100 characters or fewer.';
    if (!trimmedEmail) errors.email = 'Enter your email address.';
    else if (!EMAIL_PATTERN.test(trimmedEmail)) errors.email = 'Enter a valid email address.';
    if (!password) errors.password = 'Create a password.';
    else if (password.length < 8) errors.password = 'Use at least 8 characters.';
    else if (password.length > 72) errors.password = 'Use 72 characters or fewer.';
    if (!confirmPassword) errors.confirmPassword = 'Confirm your password.';
    else if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match.';
    return errors;
  };

  const handleSubmit = async () => {
    const errors = validate();
    setFieldErrors(errors);
    setNotice(null);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const result = await signUp(group, {
        email,
        password,
        fullName,
        marketingOptIn: group === 'general' && marketingOptIn,
      });
      if (!result.ok) {
        setNotice({ tone: 'error', message: result.message });
        return;
      }
      if (result.signedIn) {
        goAfterAuth();
        return;
      }
      setPendingEmail(email.trim());
      setNotice({ tone: 'success', message: result.message ?? 'Check your email to verify your account.' });
    } finally {
      setSubmitting(false);
    }
  };

  const openLogin = () => {
    router.replace({
      pathname: '/login',
      params: { group, ...(next ? { next } : {}) },
    });
  };

  if (pendingEmail) {
    return (
      <Screen edges={['top', 'bottom']}>
        <StackHeader title="Create account" subtitle="Check your email" />
        <Card style={styles.successCard}>
          <View style={styles.successIcon}>
            <MailCheck color={Colors.teal} size={28} />
          </View>
          <AppText variant="h2" align="center">
            Check your email
          </AppText>
          <AppText variant="body" color={Colors.textSecondary} align="center">
            We sent a verification link to {pendingEmail}. Follow the link, then return here and log
            in.
          </AppText>
          {notice ? <AuthNotice tone={notice.tone} message={notice.message} /> : null}
          <AppText variant="caption" color={Colors.textMuted} align="center">
            The verification link opens nzvedazcryptohub.io. Once verified, log in here with the
            email and password you chose.
          </AppText>
          <View style={styles.successActions}>
            <Button title="Go to log in" icon={ArrowRight} iconPosition="right" fullWidth onPress={openLogin} />
            <Button
              title="Back to account"
              variant="secondary"
              fullWidth
              onPress={() => router.replace('/account')}
            />
          </View>
        </Card>
      </Screen>
    );
  }

  return (
    <Screen edges={['top', 'bottom']}>
      <StackHeader title="Create account" subtitle="NZVEDAZ account" />

      <Card style={styles.card}>
        <AuthGroupToggle group={group} onChange={handleGroupChange} />

        {!groupConfigured ? (
          <AuthNotice
            tone="error"
            message="This account type is not available in this version of the app."
          />
        ) : null}

        <AppText variant="small" color={Colors.textSecondary}>
          {group === 'mentee'
            ? 'For paid Academy mentees. Use the email and full name from your enrolment.'
            : 'Create a free General account for public lessons and account features.'}
        </AppText>

        {notice ? <AuthNotice tone={notice.tone} message={notice.message} /> : null}

        <FormField
          label="Full name"
          value={fullName}
          onChangeText={(value) => {
            setFullName(value);
            clearFieldError('fullName');
          }}
          placeholder={group === 'mentee' ? 'Name used for enrolment' : 'Your full name'}
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          error={fieldErrors.fullName}
          editable={!submitting}
        />

        <FormField
          label="Email"
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            clearFieldError('email');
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
            clearFieldError('password');
          }}
          placeholder="At least 8 characters"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
          hint="Use 8 to 72 characters."
          error={fieldErrors.password}
          editable={!submitting}
        />

        <FormField
          label="Confirm password"
          value={confirmPassword}
          onChangeText={(value) => {
            setConfirmPassword(value);
            clearFieldError('confirmPassword');
          }}
          placeholder="Re-enter your password"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
          error={fieldErrors.confirmPassword}
          editable={!submitting}
          returnKeyType="done"
          onSubmitEditing={handleSubmit}
        />

        {group === 'general' ? (
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: marketingOptIn }}
            accessibilityLabel="Send me crypto education updates and offers. Optional."
            disabled={submitting}
            onPress={() => setMarketingOptIn((value) => !value)}
            style={styles.checkboxRow}>
            <View style={[styles.checkbox, marketingOptIn && styles.checkboxChecked]}>
              {marketingOptIn ? <Check color={Colors.bg} size={14} strokeWidth={3} /> : null}
            </View>
            <AppText variant="small" color={Colors.textSecondary} style={styles.checkboxLabel}>
              Send me crypto education updates and offers. Optional.
            </AppText>
          </Pressable>
        ) : (
          <AuthNotice
            tone="info"
            message="Mentee accounts must match the email and full name from your Academy enrolment."
          />
        )}

        <Button
          title="Create account"
          icon={UserPlus}
          fullWidth
          loading={submitting}
          disabled={!groupConfigured}
          onPress={handleSubmit}
        />

        <View style={styles.divider} />

        <View style={styles.switchBlock}>
          <AppText variant="small" color={Colors.textSecondary}>
            Already have an account?
          </AppText>
          <Button title="Log in" variant="secondary" fullWidth onPress={openLogin} />
        </View>
      </Card>

      <AppText variant="caption" color={Colors.textMuted} align="center" style={styles.footnote}>
        By creating an account you agree to the website Terms of Use and Privacy Policy.
        Verification links open on nzvedazcryptohub.io.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.md + 2,
    padding: Spacing.lg,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm + 2,
    paddingVertical: 2,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: Radius.sm - 2,
    borderWidth: 1.5,
    borderColor: Colors.borderStrong,
    backgroundColor: Colors.bgElevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkboxChecked: {
    backgroundColor: Colors.teal,
    borderColor: Colors.teal,
  },
  checkboxLabel: {
    flex: 1,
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
  successCard: {
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.xl,
    marginTop: Spacing.sm,
  },
  successIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.tealSoft,
    borderWidth: 1,
    borderColor: 'rgba(20, 184, 166, 0.35)',
  },
  successActions: {
    alignSelf: 'stretch',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
});
