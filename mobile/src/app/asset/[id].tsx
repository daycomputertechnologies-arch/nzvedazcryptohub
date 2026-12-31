import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowDownRight,
  ArrowUpRight,
  Bubbles,
  ExternalLink,
  RefreshCw,
  SearchX,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';

import { Sparkline } from '@/components/Sparkline';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconButton, StackHeader } from '@/components/ui/Headers';
import { Screen } from '@/components/ui/Screen';
import { EmptyView, ErrorView, LoadingView } from '@/components/ui/StateViews';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { fetchMarkets, getCachedMarkets } from '@/lib/api';
import { assetChange } from '@/lib/bubbles';
import {
  formatCompactUsd,
  formatPercent,
  formatPrice,
  formatUpdatedAt,
} from '@/lib/format';
import { useRemoteData } from '@/lib/hooks/useRemoteData';
import { openExternal } from '@/lib/openExternal';

function changeColor(value: number | null | undefined): string {
  if (value === null || value === undefined) return Colors.textMuted;
  return value >= 0 ? Colors.positive : Colors.negative;
}

export default function AssetDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const assetId = typeof params.id === 'string' ? params.id : '';
  const markets = useRemoteData(fetchMarkets, getCachedMarkets());
  const [chartWidth, setChartWidth] = useState(0);

  const snapshot = markets.data;
  const asset = useMemo(() => {
    if (!snapshot) return null;
    const all = [...snapshot.topAssets, ...snapshot.topGainers, ...snapshot.topLosers];
    return all.find((item) => item.id === assetId) ?? null;
  }, [snapshot, assetId]);

  const onChartLayout = (event: LayoutChangeEvent) => {
    const width = event.nativeEvent.layout.width;
    if (width > 0 && Math.abs(width - chartWidth) > 1) setChartWidth(width);
  };

  const header = (
    <StackHeader
      title={asset ? asset.symbol.toUpperCase() : 'Asset'}
      subtitle={asset?.name ?? 'Market details'}
      right={
        <IconButton
          accessibilityLabel="Refresh asset data"
          onPress={markets.refresh}
          icon={<RefreshCw color={Colors.text} size={18} />}
        />
      }
    />
  );

  if (markets.loading && !snapshot) {
    return (
      <Screen edges={['top', 'bottom']}>
        {header}
        <LoadingView label="Loading asset…" />
      </Screen>
    );
  }

  if (markets.error && !snapshot) {
    return (
      <Screen edges={['top', 'bottom']}>
        {header}
        <ErrorView
          title="Could not load this asset"
          message={markets.error}
          onRetry={markets.refresh}
        />
      </Screen>
    );
  }

  if (!asset) {
    return (
      <Screen edges={['top', 'bottom']}>
        {header}
        <EmptyView
          icon={<SearchX color={Colors.textMuted} size={22} />}
          title="Asset not found"
          message="This asset is not in the current top 100 market snapshot."
          action={
            <Button
              title="Back to markets"
              variant="secondary"
              size="sm"
              onPress={() => router.replace('/markets')}
            />
          }
        />
      </Screen>
    );
  }

  const change24h = asset.change24h;
  const change7d = assetChange(asset, '7d');
  const positive24h = change24h !== null && change24h >= 0;
  const spark = asset.sparkline7d ?? [];
  const sparkColor = (change7d ?? change24h ?? 0) >= 0 ? Colors.positive : Colors.negative;
  const sparkLow = spark.length > 0 ? Math.min(...spark) : null;
  const sparkHigh = spark.length > 0 ? Math.max(...spark) : null;

  const timeframes: { label: string; value: number | null | undefined }[] = [
    { label: '1H', value: asset.change1h },
    { label: '24H', value: asset.change24h },
    { label: '7D', value: change7d },
    { label: '30D', value: asset.change30d },
  ];

  return (
    <Screen edges={['top', 'bottom']}>
      {header}

      {markets.error ? (
        <View style={styles.staleBanner}>
          <AppText variant="caption" color="#FBBF24">
            Could not refresh. Showing the most recent market snapshot.
          </AppText>
        </View>
      ) : null}

      <LinearGradient
        colors={['rgba(59, 130, 246, 0.24)', 'rgba(14, 23, 41, 0.98)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}>
        <View style={styles.heroTop}>
          <View style={styles.logoWrap}>
            <Image
              source={{ uri: asset.image }}
              alt={asset.name}
              style={styles.logo}
              contentFit="contain"
              transition={150}
            />
          </View>
          <View style={styles.heroName}>
            <AppText variant="h2" numberOfLines={1}>
              {asset.name}
            </AppText>
            <View style={styles.symbolRow}>
              <AppText variant="smallStrong" color={Colors.textSecondary}>
                {asset.symbol.toUpperCase()}
              </AppText>
              <Badge label={`Rank #${asset.rank}`} tone="neutral" />
            </View>
          </View>
        </View>

        <View style={styles.priceBlock}>
          <AppText variant="display" style={styles.price}>
            {formatPrice(asset.price)}
          </AppText>
          <View
            style={[
              styles.changePill,
              {
                backgroundColor: positive24h ? Colors.positiveSoft : Colors.negativeSoft,
              },
            ]}>
            {positive24h ? (
              <ArrowUpRight color={Colors.positive} size={16} strokeWidth={2.4} />
            ) : (
              <ArrowDownRight color={Colors.negative} size={16} strokeWidth={2.4} />
            )}
            <AppText
              variant="smallStrong"
              color={positive24h ? Colors.positive : Colors.negative}>
              {formatPercent(change24h)} 24h
            </AppText>
          </View>
        </View>
      </LinearGradient>

      <Card style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <View>
            <AppText variant="h3">7-day trend</AppText>
            <AppText variant="caption" color={Colors.textMuted}>
              Price movement over the last seven days
            </AppText>
          </View>
          <AppText
            variant="smallStrong"
            color={sparkColor}>
            {formatPercent(change7d)}
          </AppText>
        </View>
        <View style={styles.chartWrap} onLayout={onChartLayout}>
          {spark.length >= 2 && chartWidth > 0 ? (
            <Sparkline data={spark} width={chartWidth} height={150} color={sparkColor} />
          ) : (
            <View style={styles.chartEmpty}>
              <AppText variant="small" color={Colors.textMuted}>
                7-day chart data is not available for this asset.
              </AppText>
            </View>
          )}
        </View>
        {sparkLow !== null && sparkHigh !== null ? (
          <View style={styles.chartFooter}>
            <View>
              <AppText variant="caption" color={Colors.textMuted}>
                7D LOW
              </AppText>
              <AppText variant="smallStrong">{formatPrice(sparkLow)}</AppText>
            </View>
            <View style={styles.chartFooterRight}>
              <AppText variant="caption" color={Colors.textMuted}>
                7D HIGH
              </AppText>
              <AppText variant="smallStrong">{formatPrice(sparkHigh)}</AppText>
            </View>
          </View>
        ) : null}
      </Card>

      <Card style={styles.sectionCard}>
        <AppText variant="h3">Performance</AppText>
        <View style={styles.timeframeGrid}>
          {timeframes.map((item) => (
            <View key={item.label} style={styles.timeframe}>
              <AppText variant="caption" color={Colors.textMuted}>
                {item.label}
              </AppText>
              <AppText
                variant="bodyStrong"
                color={changeColor(item.value)}
                style={styles.numeric}>
                {item.value === null || item.value === undefined
                  ? '—'
                  : formatPercent(item.value)}
              </AppText>
            </View>
          ))}
        </View>
      </Card>

      <Card style={styles.sectionCard}>
        <AppText variant="h3">Market statistics</AppText>
        <View style={styles.statRow}>
          <AppText variant="small" color={Colors.textSecondary}>
            Market cap
          </AppText>
          <AppText variant="smallStrong" style={styles.numeric}>
            {formatCompactUsd(asset.marketCap)}
          </AppText>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statRow}>
          <AppText variant="small" color={Colors.textSecondary}>
            24h trading volume
          </AppText>
          <AppText variant="smallStrong" style={styles.numeric}>
            {formatCompactUsd(asset.volume24h)}
          </AppText>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statRow}>
          <AppText variant="small" color={Colors.textSecondary}>
            Market rank
          </AppText>
          <AppText variant="smallStrong">#{asset.rank}</AppText>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statRow}>
          <AppText variant="small" color={Colors.textSecondary}>
            Ticker
          </AppText>
          <AppText variant="smallStrong">{asset.symbol.toUpperCase()}</AppText>
        </View>
      </Card>

      <View style={styles.actions}>
        <Button
          title="Open in Bubbles"
          icon={Bubbles}
          onPress={() => router.push('/bubbles')}
        />
        <Button
          title="View on CoinGecko"
          variant="secondary"
          icon={ExternalLink}
          iconPosition="right"
          onPress={() => openExternal(`https://www.coingecko.com/en/coins/${asset.id}`)}
        />
      </View>

      <AppText variant="caption" color={Colors.textMuted} align="center" style={styles.footnote}>
        Updated {formatUpdatedAt(snapshot?.fetchedAt ?? new Date())}. Market data by CoinGecko.
        Informational only, not financial advice.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  staleBanner: {
    marginBottom: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    backgroundColor: Colors.warningSoft,
  },
  hero: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.26)',
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  logoWrap: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: Colors.surface2,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logo: {
    width: 58,
    height: 58,
  },
  heroName: {
    flex: 1,
    gap: 5,
    minWidth: 0,
  },
  symbolRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  priceBlock: {
    gap: Spacing.sm,
  },
  price: {
    fontSize: 34,
    lineHeight: 40,
    fontVariant: ['tabular-nums'],
  },
  changePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 5,
    borderRadius: Radius.pill,
  },
  chartCard: {
    marginTop: Spacing.lg,
    gap: Spacing.md,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  chartWrap: {
    minHeight: 150,
    justifyContent: 'center',
  },
  chartEmpty: {
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.md,
    backgroundColor: Colors.bgElevated,
    paddingHorizontal: Spacing.lg,
  },
  chartFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.md,
  },
  chartFooterRight: {
    alignItems: 'flex-end',
  },
  sectionCard: {
    marginTop: Spacing.md,
    gap: Spacing.md,
  },
  timeframeGrid: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  timeframe: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: 4,
    borderRadius: Radius.md,
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  numeric: {
    fontVariant: ['tabular-nums'],
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  statDivider: {
    height: 1,
    backgroundColor: Colors.border,
  },
  actions: {
    marginTop: Spacing.lg,
    gap: Spacing.sm,
  },
  footnote: {
    marginTop: Spacing.lg,
    lineHeight: 17,
  },
});
