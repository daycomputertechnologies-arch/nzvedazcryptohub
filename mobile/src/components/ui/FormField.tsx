import { Eye, EyeOff } from 'lucide-react-native';
import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { AppText } from './AppText';

type FormFieldProps = TextInputProps & {
  label: string;
  error?: string | null;
  hint?: string;
};

export function FormField({
  label,
  error,
  hint,
  secureTextEntry,
  style,
  multiline,
  ...rest
}: FormFieldProps) {
  const [hidden, setHidden] = useState(Boolean(secureTextEntry));
  const isPassword = Boolean(secureTextEntry);

  return (
    <View style={styles.field}>
      <AppText variant="smallStrong" color={Colors.textSecondary} style={styles.label}>
        {label}
      </AppText>
      <View
        style={[
          styles.inputWrap,
          multiline && styles.multilineWrap,
          error ? styles.inputError : null,
        ]}>
        <TextInput
          placeholderTextColor={Colors.textMuted}
          secureTextEntry={isPassword ? hidden : false}
          style={[styles.input, multiline && styles.multiline, style]}
          selectionColor={Colors.blue}
          multiline={multiline}
          {...rest}
        />
        {isPassword ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            onPress={() => setHidden((value) => !value)}
            hitSlop={10}
            style={styles.eyeButton}>
            {hidden ? (
              <Eye color={Colors.textMuted} size={18} />
            ) : (
              <EyeOff color={Colors.textMuted} size={18} />
            )}
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <AppText variant="caption" color="#FB7185" style={styles.helper}>
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption" color={Colors.textMuted} style={styles.helper}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 6,
  },
  label: {
    letterSpacing: 0.2,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgElevated,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 48,
  },
  multilineWrap: {
    alignItems: 'flex-start',
  },
  inputError: {
    borderColor: 'rgba(244, 63, 94, 0.65)',
  },
  input: {
    flex: 1,
    color: Colors.text,
    fontFamily: Fonts.regular,
    fontSize: 14,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: Spacing.sm + 2,
  },
  multiline: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  eyeButton: {
    paddingHorizontal: Spacing.md,
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  helper: {
    marginTop: 1,
  },
});
