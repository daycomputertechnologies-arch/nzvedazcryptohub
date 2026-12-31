import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { formatPercent, formatPrice } from '@/lib/format';
import type { MarketAsset } from '@/types';
import { AppText } from './ui/AppText';

type AssetRowProps = {
  asset: MarketAsset;
  onPress?: () => void;
  showRank?: boolean;
};

export function AssetRow({ asset, onPress, showRank = true }: AssetRowProps) {
  const change = asset.change24h;
  const positive = change !== null && change >= 0;
  const changeColor =
    change === null ? Colors.textMuted : positive ? Colors.positive : Colors.negative;
  const changeBg =
    change === null ? Colors.surface2 : positive ? Colors.positiveSoft : Colors.negativeSoft;

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${asset.name}, ${formatPrice(asset.price)}, ${formatPercent(change)}`}
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {showRank ? (
        <AppText variant="caption" color={Colors.textMuted} style={styles.rank}>
          {asset.rank}
        </AppText>
      ) : null}
      <View style={styles.logoWrap}>
        {asset.image ? (
          <Image
            source={{ uri: asset.image }}
            alt={asset.name}
            style={styles.logo}
            contentFit="contain"
            transition={150}
          />
        ) : (
          <AppText variant="smallStrong" color={Colors.teal}>
            {asset.symbol.slice(0, 1)}
          </AppText>
        )}
      </View>
      <View style={styles.nameWrap}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {asset.name}
        </AppText>
        <AppText variant="caption" color={Colors.textMuted}>
          {asset.symbol.toUpperCase()}
        </AppText>
      </View>
      <View style={styles.priceWrap}>
        <AppText variant="bodyStrong" style={styles.price} numberOfLines={1}>
          {formatPrice(asset.price)}
        </AppText>
        <View style={[styles.changePill, { backgroundColor: changeBg }]}>
          <AppText style={[styles.changeText, { color: changeColor }]}>
            {formatPercent(change)}
          </AppText>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  pressed: {
    backgroundColor: Colors.surface2,
    borderColor: Colors.borderStrong,
  },
  rank: {
    width: 22,
    textAlign: 'center',
  },
  logoWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logo: {
    width: 38,
    height: 38,
  },
  nameWrap: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  priceWrap: {
    alignItems: 'flex-end',
    gap: 4,
  },
  price: {
    fontVariant: ['tabular-nums'],
  },
  changePill: {
    borderRadius: Radius.sm,
    paddingHorizontal: 7,
    paddingVertical: 2,
    minWidth: 68,
    alignItems: 'center',
  },
  changeText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 11,
    lineHeight: 16,
    fontVariant: ['tabular-nums'],
  },
});
