import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';

export type TextVariant =
  | 'display'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'body'
  | 'bodyStrong'
  | 'small'
  | 'smallStrong'
  | 'caption'
  | 'eyebrow';

type AppTextProps = TextProps & {
  variant?: TextVariant;
  color?: string;
  align?: TextStyle['textAlign'];
};

const variantStyles = StyleSheet.create({
  display: {
    fontFamily: Fonts.bold,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.6,
  },
  h1: {
    fontFamily: Fonts.bold,
    fontSize: 27,
    lineHeight: 33,
    letterSpacing: -0.4,
  },
  h2: {
    fontFamily: Fonts.semiBold,
    fontSize: 20,
    lineHeight: 27,
    letterSpacing: -0.2,
  },
  h3: {
    fontFamily: Fonts.semiBold,
    fontSize: 16,
    lineHeight: 23,
  },
  body: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    lineHeight: 23,
  },
  bodyStrong: {
    fontFamily: Fonts.semiBold,
    fontSize: 15,
    lineHeight: 23,
  },
  small: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    lineHeight: 20,
  },
  smallStrong: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    lineHeight: 20,
  },
  caption: {
    fontFamily: Fonts.medium,
    fontSize: 11,
    lineHeight: 16,
  },
  eyebrow: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
});

export function AppText({
  variant = 'body',
  color = Colors.text,
  align,
  style,
  ...rest
}: AppTextProps) {
  return <Text style={[variantStyles[variant], { color, textAlign: align }, style]} {...rest} />;
}
