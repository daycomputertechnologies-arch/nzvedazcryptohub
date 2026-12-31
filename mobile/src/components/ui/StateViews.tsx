import { CircleAlert, Inbox, RefreshCw } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';

type LoadingViewProps = {
  label?: string;
  compact?: boolean;
};

export function LoadingView({ label = 'Loading…', compact = false }: LoadingViewProps) {
  return (
    <View style={[styles.center, compact ? styles.compact : styles.spacious]}>
      <ActivityIndicator color={Colors.teal} size="small" />
      <AppText variant="small" color={Colors.textSecondary}>
        {label}
      </AppText>
    </View>
  );
}

type ErrorViewProps = {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
};

export function ErrorView({
  title = 'Could not load this right now',
  message,
  onRetry,
  retryLabel = 'Try again',
}: ErrorViewProps) {
  return (
    <Card style={styles.stateCard}>
      <View style={styles.iconCircle}>
        <CircleAlert color={Colors.warning} size={22} />
      </View>
      <AppText variant="h3" align="center">
        {title}
      </AppText>
      <AppText variant="small" color={Colors.textSecondary} align="center">
        {message}
      </AppText>
      {onRetry ? (
        <Button
          title={retryLabel}
          variant="secondary"
          size="sm"
          icon={RefreshCw}
          onPress={onRetry}
          style={styles.stateButton}
        />
      ) : null}
    </Card>
  );
}

type EmptyViewProps = {
  title: string;
  message?: string;
  icon?: ReactNode;
  action?: ReactNode;
};

export function EmptyView({ title, message, icon, action }: EmptyViewProps) {
  return (
    <View style={[styles.center, styles.emptyWrap]}>
      <View style={styles.iconCircle}>{icon ?? <Inbox color={Colors.textMuted} size={22} />}</View>
      <AppText variant="h3" align="center">
        {title}
      </AppText>
      {message ? (
        <AppText variant="small" color={Colors.textSecondary} align="center">
          {message}
        </AppText>
      ) : null}
      {action ? <View style={styles.stateButton}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  compact: {
    paddingVertical: Spacing.lg,
  },
  spacious: {
    paddingVertical: Spacing.huge,
  },
  stateCard: {
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.xl,
  },
  iconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface2,
    marginBottom: 2,
  },
  stateButton: {
    marginTop: Spacing.sm,
  },
  emptyWrap: {
    paddingVertical: Spacing.huge,
    paddingHorizontal: Spacing.lg,
  },
});
