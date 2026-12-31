import { CircleCheck, Info, TriangleAlert } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { AppText } from '../ui/AppText';

type NoticeTone = 'error' | 'success' | 'info';

type AuthNoticeProps = {
  tone?: NoticeTone;
  message: string;
};

const tones = {
  error: {
    bg: Colors.negativeSoft,
    border: 'rgba(244, 63, 94, 0.4)',
    color: '#FDA4AF',
    Icon: TriangleAlert,
  },
  success: {
    bg: Colors.positiveSoft,
    border: 'rgba(34, 197, 94, 0.4)',
    color: '#86EFAC',
    Icon: CircleCheck,
  },
  info: {
    bg: Colors.blueSoft,
    border: 'rgba(59, 130, 246, 0.4)',
    color: '#93C5FD',
    Icon: Info,
  },
} as const;

export function AuthNotice({ tone = 'info', message }: AuthNoticeProps) {
  const palette = tones[tone];
  const Icon = palette.Icon;
  return (
    <View
      accessibilityRole="alert"
      style={[styles.notice, { backgroundColor: palette.bg, borderColor: palette.border }]}>
      <Icon color={palette.color} size={17} style={styles.icon} />
      <AppText variant="small" color={Colors.text} style={styles.text}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  icon: {
    marginTop: 2,
  },
  text: {
    flex: 1,
  },
});
