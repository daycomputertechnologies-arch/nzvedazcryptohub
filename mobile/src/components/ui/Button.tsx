import { LinearGradient } from 'expo-linear-gradient';
import type { ComponentType } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { AppText } from './AppText';

export type IconComponent = ComponentType<{
  color?: string;
  size?: number;
  strokeWidth?: number;
}>;

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

type ButtonProps = {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconComponent;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

const sizeHeights: Record<ButtonSize, number> = { sm: 40, md: 48, lg: 54 };
const sizePadding: Record<ButtonSize, number> = { sm: 14, md: 18, lg: 22 };
const textSizes: Record<ButtonSize, number> = { sm: 13, md: 14, lg: 15 };
const iconSizes: Record<ButtonSize, number> = { sm: 16, md: 18, lg: 19 };

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  accessibilityLabel,
}: ButtonProps) {
  const inactive = disabled || loading;
  const isPrimary = variant === 'primary';
  const textColor = isPrimary ? Colors.bg : variant === 'danger' ? Colors.negative : Colors.text;
  const iconColor = isPrimary ? Colors.bg : variant === 'danger' ? Colors.negative : Colors.text;
  const height = sizeHeights[size];
  const paddingHorizontal = sizePadding[size];
  const iconSize = iconSizes[size];

  const content = (
    <View style={styles.content}>
      {loading ? (
        <ActivityIndicator size="small" color={iconColor} />
      ) : Icon && iconPosition === 'left' ? (
        <Icon color={iconColor} size={iconSize} strokeWidth={2.2} />
      ) : null}
      <AppText
        style={{
          fontFamily: Fonts.semiBold,
          fontSize: textSizes[size],
          lineHeight: textSizes[size] + 6,
          color: textColor,
        }}
        numberOfLines={1}>
        {title}
      </AppText>
      {!loading && Icon && iconPosition === 'right' ? (
        <Icon color={iconColor} size={iconSize} strokeWidth={2.2} />
      ) : null}
    </View>
  );

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: inactive, busy: loading }}
      onPress={onPress}
      disabled={inactive}
      style={({ pressed }) => [
        styles.base,
        { height, paddingHorizontal },
        fullWidth && styles.fullWidth,
        variant === 'secondary' && styles.secondary,
        variant === 'ghost' && styles.ghost,
        variant === 'danger' && styles.danger,
        pressed && styles.pressed,
        inactive && styles.disabled,
        style,
      ]}>
      {isPrimary ? (
        <LinearGradient
          colors={['#3B82F6', '#14B8A6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[StyleSheet.absoluteFill, styles.gradient]}
        />
      ) : null}
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  gradient: {
    borderRadius: Radius.md,
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  secondary: {
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.6)',
    backgroundColor: Colors.surface,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  danger: {
    borderWidth: 1,
    borderColor: 'rgba(244, 63, 94, 0.35)',
    backgroundColor: Colors.negativeSoft,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  pressed: {
    opacity: 0.82,
  },
  disabled: {
    opacity: 0.5,
  },
});
