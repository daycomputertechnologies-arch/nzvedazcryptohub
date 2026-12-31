import { useRouter } from 'expo-router';
import {
  ArrowUpRight,
  Bubbles,
  CalendarDays,
  ChevronRight,
  CreditCard,
  ExternalLink,
  GraduationCap,
  Layers,
  LogIn,
  LogOut,
  Mail,
  Megaphone,
  ShieldCheck,
  UserPlus,
  Users,
  type LucideIcon,
} from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { BrandLogo } from '@/components/ui/Brand';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/Headers';
import { Screen } from '@/components/ui/Screen';
import { LoadingView } from '@/components/ui/StateViews';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { siteUrl } from '@/lib/api';
import {
  AUTH_GROUPS,
  type AccountGroup,
} from '@/lib/auth/config';
import { sessionDisplayName, useAuth } from '@/lib/auth/context';
import { openExternal } from '@/lib/openExternal';

const socialLinks = [
  { label: 'X (Twitter)', href: 'https://twitter.com/NzvedazCrypto' },
  { label: 'Facebook', href: 'https://www.facebook.com/VengieZim/' },
  { label: 'Instagram', href: 'https://www.instagram.com/nzvedazcryptoacademy/' },
  { label: 'TikTok', href: 'https://www.tiktok.com/@nzvedazcryptohub' },
  { label: 'YouTube', href: 'https://youtube.com/@nzvedazcryptohub' },
];

type HubRowProps = {
  icon: LucideIcon;
  title: string;
  caption: string;
  onPress: () => void;
  iconColor?: string;
};

function HubRow({ icon: Icon, title, caption, onPress, iconColor = Colors.teal }: HubRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => [styles.hubRow, pressed && styles.hubRowPressed]}>
      <View style={styles.hubIcon}>
        <Icon color={iconColor} size={18} strokeWidth={2} />
      </View>
      <View style={styles.hubText}>
        <AppText variant="smallStrong" style={styles.hubTitle}>
          {title}
        </AppText>
        <AppText variant="caption" color={Colors.textMuted} style={styles.hubCaption}>
          {caption}
        </AppText>
      </View>
      <ChevronRight color={Colors.textMuted} size={18} />
    </Pressable>
  );
}

const groupMeta: Record<AccountGroup, { label: string; tone: 'blue' | 'teal'; blurb: string }> = {
  general: {
    label: 'General account',
    tone: 'blue',
    blurb: 'Community updates, public lessons and account features.',
  },
  mentee: {
    label: 'Mentee account',
    tone: 'teal',
    blurb: 'Enrolled Academy mentees. Unlocks mentee lessons and coach booking.',
  },
};

export default function AccountScreen() {
  const router = useRouter();
  const { ready, sessions, configured, signOut } = useAuth();
  const [signingOutGroup, setSigningOutGroup] = useState<AccountGroup | null>(null);

  const activeGroups = AUTH_GROUPS.filter((group) => sessions[group] !== null);
  const signedIn = activeGroups.length > 0;

  const handleSignOut = async (group: AccountGroup) => {
    setSigningOutGroup(group);
    try {
      await signOut(group);
    } finally {
      setSigningOutGroup(null);
    }
  };

  const openSite = (path: string) => openExternal(siteUrl(path));

  return (
    <Screen>
      <PageHeader
        eyebrow="Membership"
        title="Account"
        subtitle={
          signedIn
            ? 'Your NZVEDAZ account on this device.'
            : 'Sign in to unlock mentee lessons, or create a free General account.'
        }
      />

      {!ready ? (
        <Card>
          <LoadingView label="Checking your session…" compact />
        </Card>
      ) : signedIn ? (
        <View style={styles.stack}>
          {activeGroups.map((group) => {
            const session = sessions[group];
            if (!session) return null;
            const meta = groupMeta[group];
            const email = session.user.email ?? 'Email unavailable';
            return (
              <Card key={group} style={styles.accountCard}>
                <View style={styles.accountTop}>
                  <View style={styles.avatar}>
                    <AppText variant="h3" color="#93C5FD">
                      {sessionDisplayName(session).slice(0, 1).toUpperCase()}
                    </AppText>
                  </View>
                  <View style={styles.accountInfo}>
                    <AppText variant="h3" numberOfLines={1}>
                      {sessionDisplayName(session)}
                    </AppText>
                    <AppText variant="small" color={Colors.textSecondary} numberOfLines={1}>
                      {email}
                    </AppText>
                  </View>
                  <ShieldCheck color={Colors.positive} size={20} />
                </View>
                <View style={styles.badgeRow}>
                  <Badge label={meta.label} tone={meta.tone} />
                  <Badge label="Email verified" tone="positive" />
                </View>
                <AppText variant="small" color={Colors.textSecondary}>
                  {meta.blurb}
                </AppText>
                <View style={styles.accountActions}>
                  <Button
                    title="Open dashboard on website"
                    variant="secondary"
                    size="sm"
                    icon={ExternalLink}
                    iconPosition="right"
                    onPress={() => openSite('/dashboard')}
                  />
                  <Button
                    title="Sign out"
                    variant="danger"
                    size="sm"
                    icon={LogOut}
                    loading={signingOutGroup === group}
                    onPress={() => handleSignOut(group)}
                  />
                </View>
                {group === 'mentee' ? (
                  <Button
                    title="Book a coaching session"
                    variant="ghost"
                    size="sm"
                    icon={Users}
                    onPress={() => openSite('/team#booking-heading')}
                    style={styles.menteeBooking}
                  />
                ) : null}
              </Card>
            );
          })}

          {activeGroups.length === 1 ? (
            <Card style={styles.switchCard}>
              <AppText variant="small" color={Colors.textSecondary}>
                Signed in as {groupMeta[activeGroups[0]].label.toLowerCase()}. Need the other
                account type? Sign in with the other group from the login screen; both sessions can
                stay active on this device.
              </AppText>
              <Button
                title="Sign in to another account"
                variant="secondary"
                size="sm"
                icon={LogIn}
                onPress={() => router.push('/login')}
                style={styles.switchButton}
              />
            </Card>
          ) : null}
        </View>
      ) : (
        <>
          <Card style={styles.welcomeCard}>
            <View style={styles.welcomeTop}>
              <BrandLogo size={46} />
              <View style={styles.welcomeText}>
                <AppText variant="h2">Welcome to NZVEDAZ</AppText>
                <AppText variant="small" color={Colors.textSecondary}>
                  One app for markets, news, lessons, bubbles and community updates.
                </AppText>
              </View>
            </View>
            <View style={styles.welcomeActions}>
              <Button
                title="Log in"
                icon={LogIn}
                fullWidth
                onPress={() => router.push('/login')}
              />
              <Button
                title="Create account"
                variant="secondary"
                icon={UserPlus}
                fullWidth
                onPress={() => router.push('/register')}
              />
            </View>
            {!configured.general && !configured.mentee ? (
              <AppText variant="caption" color="#FBBF24">
                Account sign-in is not available in this version of the app.
              </AppText>
            ) : null}
          </Card>

          <View style={styles.typeRow}>
            <Card style={styles.typeCard}>
              <Badge label="General" tone="blue" />
              <AppText variant="h3" style={styles.typeTitle}>
                Community account
              </AppText>
              <AppText variant="caption" color={Colors.textSecondary}>
                Free account for public lessons, updates and website checkout.
              </AppText>
            </Card>
            <Card style={styles.typeCard}>
              <Badge label="Mentee" tone="teal" />
              <AppText variant="h3" style={styles.typeTitle}>
                Enrolled Academy
              </AppText>
              <AppText variant="caption" color={Colors.textSecondary}>
                For paid mentees. Unlocks mentee lessons, dashboard and coaching bookings.
              </AppText>
            </Card>
          </View>
        </>
      )}

      <AppText variant="eyebrow" color={Colors.teal} style={styles.sectionLabel}>
        Explore & manage
      </AppText>
      <Card padded={false} style={styles.listCard}>
        <HubRow
          icon={Megaphone}
          iconColor="#93C5FD"
          title="Promotions"
          caption="Community announcements, events and offers"
          onPress={() => router.push('/promotions')}
        />
        <View style={styles.listDivider} />
        <HubRow
          icon={Bubbles}
          title="Crypto Bubbles"
          caption="Interactive market visualisation"
          onPress={() => router.push('/bubbles')}
        />
        <View style={styles.listDivider} />
        <HubRow
          icon={Layers}
          iconColor="#93C5FD"
          title="Ecosystem"
          caption="Big Five Token, BabyBFT, Swap and initiatives"
          onPress={() => router.push('/ecosystem')}
        />
        <View style={styles.listDivider} />
        <HubRow
          icon={GraduationCap}
          title="Mentee dashboard"
          caption="Opens on nzvedazcryptohub.io"
          onPress={() => openSite('/dashboard')}
        />
        <View style={styles.listDivider} />
        <HubRow
          icon={Users}
          iconColor="#93C5FD"
          title="Coach booking"
          caption="Book a one-on-one session on the website"
          onPress={() => openSite('/team#booking-heading')}
        />
        <View style={styles.listDivider} />
        <HubRow
          icon={CreditCard}
          title="Course checkout"
          caption="Enrol or pay for membership on the website"
          onPress={() => openSite('/checkout')}
        />
        <View style={styles.listDivider} />
        <HubRow
          icon={CalendarDays}
          iconColor="#93C5FD"
          title="Economic calendar"
          caption="Macro events that move markets"
          onPress={() => openSite('/calendar')}
        />
      </Card>

      <AppText variant="eyebrow" color={Colors.teal} style={styles.sectionLabel}>
        Legal & support
      </AppText>
      <Card padded={false} style={styles.listCard}>
        <HubRow
          icon={ShieldCheck}
          title="Privacy Policy"
          caption="How we handle your information"
          onPress={() => openSite('/privacy')}
        />
        <View style={styles.listDivider} />
        <HubRow
          icon={ShieldCheck}
          iconColor="#93C5FD"
          title="Terms of Use"
          caption="Rules for using NZVEDAZ services"
          onPress={() => openSite('/terms')}
        />
        <View style={styles.listDivider} />
        <HubRow
          icon={ShieldCheck}
          title="Disclaimer"
          caption="Educational content, not financial advice"
          onPress={() => openSite('/disclaimer')}
        />
        <View style={styles.listDivider} />
        <HubRow
          icon={Mail}
          iconColor="#93C5FD"
          title="Contact us"
          caption="enquiries@nzvedazcryptohub.io"
          onPress={() => openExternal('mailto:enquiries@nzvedazcryptohub.io')}
        />
      </Card>

      <Card style={styles.connectCard}>
        <View style={styles.connectHeader}>
          <AppText variant="h3">Follow NZVEDAZ</AppText>
          <ArrowUpRight color={Colors.textMuted} size={16} />
        </View>
        <View style={styles.socialWrap}>
          {socialLinks.map((social) => (
            <Pressable
              key={social.label}
              accessibilityRole="link"
              accessibilityLabel={social.label}
              onPress={() => openExternal(social.href)}
              style={({ pressed }) => [styles.socialChip, pressed && { opacity: 0.7 }]}>
              <AppText variant="caption" color={Colors.textSecondary} style={styles.socialText}>
                {social.label}
              </AppText>
            </Pressable>
          ))}
        </View>
      </Card>

      <AppText variant="caption" color={Colors.textMuted} align="center" style={styles.footnote}>
        NZVEDAZ Crypto Hub & Academy · African-rooted. Globally connected.{'\n'}
        Educational and market information only. Not financial advice. Data by CoinGecko.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: Spacing.md,
  },
  accountCard: {
    gap: Spacing.md,
  },
  accountTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.blueSoft,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.35)',
  },
  accountInfo: {
    flex: 1,
    gap: 1,
    minWidth: 0,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  accountActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  menteeBooking: {
    alignSelf: 'flex-start',
    marginTop: -4,
  },
  switchCard: {
    gap: Spacing.md,
    backgroundColor: Colors.bgElevated,
  },
  switchButton: {
    alignSelf: 'flex-start',
  },
  welcomeCard: {
    gap: Spacing.lg,
  },
  welcomeTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  welcomeText: {
    flex: 1,
    gap: 3,
  },
  welcomeActions: {
    gap: Spacing.sm,
  },
  typeRow: {
    flexDirection: 'row',
    gap: Spacing.sm + 2,
    marginTop: Spacing.md,
  },
  typeCard: {
    flex: 1,
    gap: 6,
    padding: Spacing.md + 2,
  },
  typeTitle: {
    marginTop: 2,
  },
  sectionLabel: {
    marginTop: Spacing.xl,
    marginBottom: Spacing.sm + 2,
  },
  listCard: {
    overflow: 'hidden',
  },
  hubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: Spacing.md,
  },
  hubRowPressed: {
    backgroundColor: Colors.surface2,
  },
  hubIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface2,
  },
  hubText: {
    flex: 1,
    gap: 1,
    minWidth: 0,
  },
  hubTitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  hubCaption: {
    lineHeight: 16,
  },
  listDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 62,
  },
  connectCard: {
    marginTop: Spacing.lg,
    gap: Spacing.md,
  },
  connectHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  socialWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  socialChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.bgElevated,
  },
  socialText: {
    fontFamily: 'Poppins_500Medium',
  },
  footnote: {
    marginTop: Spacing.xl,
    lineHeight: 17,
  },
});
