import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { AppText } from './AppText';

export type BadgeTone = 'neutral' | 'blue' | 'teal' | 'positive' | 'negative' | 'warning';

const toneColors: Record<BadgeTone, { bg: string; text: string; border: string }> = {
  neutral: { bg: Colors.surface2, text: Colors.textSecondary, border: Colors.border },
  blue: { bg: Colors.blueSoft, text: '#93C5FD', border: 'rgba(59, 130, 246, 0.35)' },
  teal: { bg: Colors.tealSoft, text: '#5EEAD4', border: 'rgba(20, 184, 166, 0.35)' },
  positive: { bg: Colors.positiveSoft, text: '#4ADE80', border: 'rgba(34, 197, 94, 0.35)' },
  negative: { bg: Colors.negativeSoft, text: '#FB7185', border: 'rgba(244, 63, 94, 0.35)' },
  warning: { bg: Colors.warningSoft, text: '#FBBF24', border: 'rgba(245, 158, 11, 0.35)' },
};

type BadgeProps = {
  label: string;
  tone?: BadgeTone;
  style?: StyleProp<ViewStyle>;
};

export function Badge({ label, tone = 'neutral', style }: BadgeProps) {
  const palette = toneColors[tone];
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: palette.bg, borderColor: palette.border },
        style,
      ]}>
      <AppText
        style={styles.label}
        color={palette.text}
        numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: Radius.pill,
    borderWidth: 1,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 3,
  },
  label: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 10,
    lineHeight: 15,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
});
