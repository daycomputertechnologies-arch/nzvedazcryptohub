import { Megaphone, RefreshCw } from 'lucide-react-native';
import { Pressable, RefreshControl, StyleSheet, View } from 'react-native';

import { PromoCard } from '@/components/PromoCard';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconButton, StackHeader } from '@/components/ui/Headers';
import { Screen } from '@/components/ui/Screen';
import { EmptyView, ErrorView, LoadingView } from '@/components/ui/StateViews';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { isConfirmedSession, useAuth } from '@/lib/auth/context';
import { fetchPromotions, siteUrl } from '@/lib/api';
import { useRemoteData } from '@/lib/hooks/useRemoteData';
import { openExternal } from '@/lib/openExternal';

export default function PromotionsScreen() {
  const promotions = useRemoteData(fetchPromotions);
  const { sessions } = useAuth();
  const menteeSignedIn = isConfirmedSession(sessions.mentee);
  const items = promotions.data ?? [];

  return (
    <Screen
      edges={['top', 'bottom']}
      refreshControl={
        <RefreshControl
          refreshing={promotions.refreshing}
          onRefresh={promotions.refresh}
          tintColor={Colors.teal}
          colors={[Colors.teal]}
          progressBackgroundColor={Colors.surface}
        />
      }>
      <StackHeader
        title="Promotions"
        subtitle="Community announcements and events"
        right={
          <IconButton
            accessibilityLabel="Refresh promotions"
            onPress={promotions.refresh}
            icon={<RefreshCw color={Colors.text} size={18} />}
          />
        }
      />

      <AppText variant="h1" style={styles.title}>
        What&apos;s happening in the hub
      </AppText>
      <AppText variant="body" color={Colors.textSecondary} style={styles.subtitle}>
        Published announcements, community events and offers from NZVEDAZ Crypto Hub.
      </AppText>

      {promotions.error && promotions.data ? (
        <Pressable onPress={promotions.refresh} style={styles.staleBanner}>
          <AppText variant="caption" color="#FBBF24">
            Could not refresh promotions. Showing the last loaded list. Tap to retry.
          </AppText>
        </Pressable>
      ) : null}

      {promotions.loading && !promotions.data ? (
        <Card style={styles.stateCard}>
          <LoadingView label="Loading promotions…" />
        </Card>
      ) : promotions.error && !promotions.data ? (
        <ErrorView
          title="Promotions unavailable"
          message={promotions.error}
          onRetry={promotions.refresh}
        />
      ) : items.length === 0 ? (
        <EmptyView
          icon={<Megaphone color={Colors.textMuted} size={22} />}
          title="No promotions right now"
          message="New community announcements will appear here as soon as they are published. Pull down to refresh."
        />
      ) : (
        <View style={styles.list}>
          {items.map((promotion) => (
            <PromoCard
              key={promotion.id}
              promotion={promotion}
              onOpenLink={(url) => openExternal(url)}
            />
          ))}
        </View>
      )}

      {menteeSignedIn ? (
        <Card style={styles.menteeCard}>
          <AppText variant="h3">Mentee-exclusive promotions</AppText>
          <AppText variant="small" color={Colors.textSecondary}>
            You are signed in as a mentee. Additional mentee-only promotions are available in the
            promotions area on the website.
          </AppText>
          <Button
            title="Open website promotions"
            variant="secondary"
            size="sm"
            onPress={() => openExternal(siteUrl('/promotions'))}
            style={styles.menteeButton}
          />
        </Card>
      ) : (
        <Card style={styles.menteeCard}>
          <AppText variant="h3">Mentee-only updates</AppText>
          <AppText variant="small" color={Colors.textSecondary}>
            Some promotions are shared only with enrolled mentees. Sign in with a Mentee account to
            unlock mentee lessons and dashboard links.
          </AppText>
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    marginTop: Spacing.xs,
  },
  subtitle: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  staleBanner: {
    marginBottom: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    backgroundColor: Colors.warningSoft,
  },
  stateCard: {
    marginTop: Spacing.sm,
  },
  list: {
    gap: Spacing.md,
  },
  menteeCard: {
    marginTop: Spacing.xl,
    gap: Spacing.sm,
    backgroundColor: Colors.bgElevated,
  },
  menteeButton: {
    alignSelf: 'flex-start',
    marginTop: 2,
  },
});
