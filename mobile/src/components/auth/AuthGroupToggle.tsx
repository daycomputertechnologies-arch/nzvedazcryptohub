import { Pressable, StyleSheet, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import type { AccountGroup } from '@/lib/auth/config';
import { AppText } from '../ui/AppText';

type AuthGroupToggleProps = {
  group: AccountGroup;
  onChange: (group: AccountGroup) => void;
};

const options: { value: AccountGroup; label: string; caption: string }[] = [
  { value: 'general', label: 'General', caption: 'Community account' },
  { value: 'mentee', label: 'Mentee', caption: 'Enrolled Academy' },
];

export function AuthGroupToggle({ group, onChange }: AuthGroupToggleProps) {
  return (
    <View style={styles.row} accessibilityRole="tablist">
      {options.map((option) => {
        const active = group === option.value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.option,
              active && styles.optionActive,
              pressed && { opacity: 0.78 },
            ]}>
            <AppText
              variant="smallStrong"
              color={active ? '#93C5FD' : Colors.textSecondary}
              style={styles.optionLabel}>
              {option.label}
            </AppText>
            <AppText
              variant="caption"
              color={active ? Colors.textSecondary : Colors.textMuted}
              style={styles.optionCaption}>
              {option.caption}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  option: {
    flex: 1,
    alignItems: 'center',
    gap: 1,
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.bgElevated,
  },
  optionActive: {
    borderColor: 'rgba(59, 130, 246, 0.6)',
    backgroundColor: Colors.blueSoft,
  },
  optionLabel: {
    fontSize: 14,
    lineHeight: 20,
  },
  optionCaption: {
    fontSize: 10,
    lineHeight: 14,
    textAlign: 'center',
  },
});
