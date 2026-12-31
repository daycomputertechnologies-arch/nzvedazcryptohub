import { Search, X } from 'lucide-react-native';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';

type SearchInputProps = Omit<TextInputProps, 'style'> & {
  value: string;
  onChangeText: (value: string) => void;
  onClear?: () => void;
};

export function SearchInput({ value, onChangeText, onClear, placeholder, ...rest }: SearchInputProps) {
  return (
    <View style={styles.wrap}>
      <Search color={Colors.textMuted} size={18} strokeWidth={2} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder ?? 'Search'}
        placeholderTextColor={Colors.textMuted}
        selectionColor={Colors.blue}
        style={styles.input}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        {...rest}
      />
      {value.length > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={10}
          onPress={() => {
            onChangeText('');
            onClear?.();
          }}
          style={styles.clear}>
          <X color={Colors.textSecondary} size={16} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.bgElevated,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    minHeight: 46,
  },
  input: {
    flex: 1,
    color: Colors.text,
    fontFamily: Fonts.regular,
    fontSize: 14,
    paddingVertical: Spacing.sm,
  },
  clear: {
    padding: 4,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface2,
  },
});
