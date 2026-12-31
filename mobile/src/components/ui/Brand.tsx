import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { Colors, Fonts, Spacing } from '@/constants/theme';
import { AppText } from './AppText';

const logoSource = require('@/assets/brand/hub-logo-transparent.png');

type BrandLogoProps = {
  size?: number;
};

export function BrandLogo({ size = 36 }: BrandLogoProps) {
  return (
    <Image
      source={logoSource}
      alt="NZVEDAZ Crypto Hub logo"
      style={{ width: size, height: size }}
      contentFit="contain"
      accessibilityLabel="NZVEDAZ Crypto Hub logo"
    />
  );
}

type BrandLockupProps = {
  compact?: boolean;
  subtitle?: string;
};

export function BrandLockup({ compact = false, subtitle }: BrandLockupProps) {
  return (
    <View style={styles.lockup}>
      <BrandLogo size={compact ? 30 : 38} />
      <View style={styles.lockupText}>
        <AppText
          style={{
            fontFamily: Fonts.bold,
            fontSize: compact ? 15 : 17,
            lineHeight: compact ? 21 : 23,
            letterSpacing: -0.2,
          }}
          numberOfLines={1}>
          NZVEDAZ
        </AppText>
        <AppText
          variant="caption"
          color={Colors.textMuted}
          style={styles.lockupSub}
          numberOfLines={1}>
          {subtitle ?? 'CRYPTO HUB & ACADEMY'}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  lockup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
  },
  lockupText: {
    justifyContent: 'center',
  },
  lockupSub: {
    fontSize: 9,
    lineHeight: 13,
    letterSpacing: 1.3,
    fontFamily: Fonts.semiBold,
    marginTop: -1,
  },
});
