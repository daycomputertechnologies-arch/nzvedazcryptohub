import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ArrowDownRight, ArrowUpRight, Bubbles, RefreshCw, X } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import Svg, { Circle, Text as SvgText } from 'react-native-svg';

import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconButton, StackHeader } from '@/components/ui/Headers';
import { Screen } from '@/components/ui/Screen';
import { SearchInput } from '@/components/ui/SearchInput';
import { EmptyView, ErrorView, LoadingView } from '@/components/ui/StateViews';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { bubbleSectorMap } from '@/content/bubbleSectors';
import { fetchMarkets, getCachedMarkets } from '@/lib/api';
import {
  assetChange,
  bubbleFill,
  bubbleSectors,
  bubbleSizeMetrics,
  bubbleSizeValues,
  bubbleTimeframes,
  computeBubbleRadii,
  filterBubbleAssets,
  packBubblePositions,
  timeframeLabels,
  type BubbleSector,
  type BubbleSizeMetric,
  type BubbleTimeframe,
} from '@/lib/bubbles';
import {
  formatCompactUsd,
  formatPercent,
  formatPrice,
  formatUpdatedAt,
} from '@/lib/format';
import { useRemoteData } from '@/lib/hooks/useRemoteData';
import type { MarketAsset } from '@/types';

export default function BubblesScreen() {
  const router = useRouter();
  const markets = useRemoteData(fetchMarkets, getCachedMarkets());
  const [timeframe, setTimeframe] = useState<BubbleTimeframe>('24h');
  const [metric, setMetric] = useState<BubbleSizeMetric>('marketCap');
  const [sector, setSector] = useState<BubbleSector>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [chartWidth, setChartWidth] = useState(0);

  const snapshot = markets.data;
  const allAssets = useMemo(() => snapshot?.topAssets ?? [], [snapshot]);

  const filteredAssets = useMemo(
    () =>
      filterBubbleAssets(allAssets, {
        sector,
        query,
        sectorMap: bubbleSectorMap,
      }),
    [allAssets, sector, query],
  );

  const chartHeight =
    chartWidth > 0 ? Math.round(Math.min(500, Math.max(330, chartWidth * 0.95))) : 360;

  const bubbles = useMemo(() => {
    if (chartWidth <= 0 || filteredAssets.length === 0) return [];
    const sizes = bubbleSizeValues(filteredAssets, metric, timeframe);
    const radii = computeBubbleRadii(sizes, chartWidth, chartHeight);
    const packed = packBubblePositions(
      filteredAssets.map((asset, index) => ({ id: asset.id, r: radii[index] ?? 0 })),
      chartWidth,
      chartHeight,
    );
    const byId = new Map(filteredAssets.map((asset) => [asset.id, asset]));
    return packed
      .map((bubble) => {
        const asset = byId.get(bubble.id);
        if (!asset || bubble.r <= 0) return null;
        const change = assetChange(asset, timeframe);
        return {
          id: bubble.id,
          x: bubble.x,
          y: bubble.y,
          r: bubble.r,
          asset,
          change,
          fill: bubbleFill(change),
        };
      })
      .filter((bubble): bubble is NonNullable<typeof bubble> => bubble !== null)
      .sort((a, b) => b.r - a.r);
  }, [chartWidth, chartHeight, filteredAssets, metric, timeframe]);

  const selectedAsset: MarketAsset | null = useMemo(() => {
    if (!selectedId) return null;
    return allAssets.find((asset) => asset.id === selectedId) ?? null;
  }, [allAssets, selectedId]);

  const selectedChange = selectedAsset ? assetChange(selectedAsset, timeframe) : null;
  const metricLabel =
    bubbleSizeMetrics.find((item) => item.value === metric)?.label.toLowerCase() ?? 'market cap';
  const sectorLabel = bubbleSectors.find((item) => item.value === sector)?.label ?? 'Top 100';

  const onChartLayout = (event: LayoutChangeEvent) => {
    const width = event.nativeEvent.layout.width;
    if (width > 0 && Math.abs(width - chartWidth) > 1) setChartWidth(width);
  };

  const header = (
    <StackHeader
      title="Crypto Bubbles"
      subtitle="Top 100 market visualisation"
      right={
        <IconButton
          accessibilityLabel="Refresh bubbles"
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
        <LoadingView label="Loading bubble data…" />
      </Screen>
    );
  }

  if (markets.error && !snapshot) {
    return (
      <Screen edges={['top', 'bottom']}>
        {header}
        <ErrorView
          title="Bubble data unavailable"
          message={markets.error}
          onRetry={markets.refresh}
        />
      </Screen>
    );
  }

  const selectedPositive = selectedChange !== null && selectedChange >= 0;
  const selectedColors =
    selectedChange === null
      ? { color: Colors.textMuted, bg: Colors.surface2 }
      : selectedPositive
        ? { color: Colors.positive, bg: Colors.positiveSoft }
        : { color: Colors.negative, bg: Colors.negativeSoft };

  return (
    <Screen
      edges={['top', 'bottom']}
      refreshControl={
        <RefreshControl
          refreshing={markets.refreshing}
          onRefresh={markets.refresh}
          tintColor={Colors.teal}
          colors={[Colors.teal]}
          progressBackgroundColor={Colors.surface}
        />
      }>
      {header}

      <AppText variant="body" color={Colors.textSecondary} style={styles.intro}>
        A live map of the largest cryptocurrencies. Each bubble is one asset. Tap a bubble to
        inspect its price, move and market stats.
      </AppText>

      {markets.error && snapshot ? (
        <Pressable onPress={markets.refresh} style={styles.staleBanner}>
          <AppText variant="caption" color="#FBBF24">
            Could not refresh live data. Showing the most recent snapshot. Tap to retry.
          </AppText>
        </Pressable>
      ) : null}

      <Card style={styles.controlsCard}>
        <View style={styles.controlGroup}>
          <AppText variant="caption" color={Colors.textMuted} style={styles.controlLabel}>
            TIMEFRAME · {timeframeLabels[timeframe]} PRICE CHANGE
          </AppText>
          <View style={styles.segmentRow}>
            {bubbleTimeframes.map((item) => {
              const active = timeframe === item;
              return (
                <Pressable
                  key={item}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setTimeframe(item)}
                  style={[styles.segment, active && styles.segmentActive]}>
                  <AppText
                    variant="smallStrong"
                    color={active ? Colors.bg : Colors.textSecondary}
                    style={styles.segmentText}>
                    {timeframeLabels[item]}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.controlGroup}>
          <AppText variant="caption" color={Colors.textMuted} style={styles.controlLabel}>
            BUBBLE SIZE
          </AppText>
          <View style={styles.segmentRow}>
            {bubbleSizeMetrics.map((item) => {
              const active = metric === item.value;
              return (
                <Pressable
                  key={item.value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setMetric(item.value)}
                  style={[styles.segment, active && styles.segmentActive]}>
                  <AppText
                    variant="caption"
                    color={active ? Colors.bg : Colors.textSecondary}
                    style={[styles.segmentText, styles.metricText]}>
                    {item.label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.controlGroup}>
          <AppText variant="caption" color={Colors.textMuted} style={styles.controlLabel}>
            SECTOR
          </AppText>
          <View style={styles.sectorRow}>
            {bubbleSectors.map((item) => {
              const active = sector === item.value;
              return (
                <Pressable
                  key={item.value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setSector(item.value)}
                  style={[styles.sectorChip, active && styles.sectorChipActive]}>
                  <AppText
                    variant="smallStrong"
                    color={active ? '#93C5FD' : Colors.textSecondary}>
                    {item.label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>
      </Card>

      <View style={styles.searchWrap}>
        <SearchInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search bubble by name or symbol"
        />
      </View>

      <Card padded={false} style={styles.chartCard}>
        <View style={styles.chartTop}>
          <View style={styles.chartTitleWrap}>
            <View style={styles.chartTitleRow}>
              <Bubbles color={Colors.teal} size={17} />
              <AppText variant="h3">{sectorLabel}</AppText>
            </View>
            <AppText variant="caption" color={Colors.textMuted}>
              Size = {metricLabel} · Colour = {timeframeLabels[timeframe]} price change
            </AppText>
          </View>
          <Badge label={`${bubbles.length || filteredAssets.length} assets`} tone="neutral" />
        </View>

        <View style={styles.chartArea} onLayout={onChartLayout}>
          {filteredAssets.length === 0 ? (
            <EmptyView
              title="No matching assets"
              message="Try another sector or clear the search to see bubbles."
            />
          ) : bubbles.length > 0 ? (
            <Svg width={chartWidth} height={chartHeight}>
              {bubbles.map((bubble) => {
                const selected = bubble.id === selectedId;
                return (
                  <Circle
                    key={bubble.id}
                    cx={bubble.x}
                    cy={bubble.y}
                    r={bubble.r}
                    fill={bubble.fill}
                    stroke={selected ? '#FFFFFF' : 'rgba(5, 9, 20, 0.55)'}
                    strokeWidth={selected ? 2.6 : 1.1}
                    onPress={() => setSelectedId(bubble.id)}
                  />
                );
              })}
              {bubbles.map((bubble) => {
                if (bubble.r < 25) return null;
                const label = bubble.asset.symbol.toUpperCase().slice(0, 6);
                const fontSize = Math.min(13, Math.max(8, bubble.r * 0.3));
                return (
                  <SvgText
                    key={`label-${bubble.id}`}
                    x={bubble.x}
                    y={bubble.y + fontSize * 0.36}
                    fill="#FFFFFF"
                    fillOpacity={0.95}
                    fontSize={fontSize}
                    fontWeight="700"
                    textAnchor="middle"
                    pointerEvents="none">
                    {label}
                  </SvgText>
                );
              })}
            </Svg>
          ) : (
            <View style={styles.chartPlaceholder}>
              <AppText variant="small" color={Colors.textMuted}>
                Building bubbles…
              </AppText>
            </View>
          )}
        </View>

        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: Colors.positive }]} />
            <AppText variant="caption" color={Colors.textMuted}>
              Gaining
            </AppText>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: Colors.negative }]} />
            <AppText variant="caption" color={Colors.textMuted}>
              Losing
            </AppText>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#64748B' }]} />
            <AppText variant="caption" color={Colors.textMuted}>
              Flat / unavailable
            </AppText>
          </View>
        </View>
      </Card>

      <Card style={styles.detailCard}>
        {selectedAsset ? (
          <>
            <View style={styles.detailTop}>
              <View style={styles.detailAsset}>
                <View style={styles.detailLogoWrap}>
                  <Image
                    source={{ uri: selectedAsset.image }}
                    alt={selectedAsset.name}
                    style={styles.detailLogo}
                    contentFit="contain"
                    transition={150}
                  />
                </View>
                <View style={styles.detailNameWrap}>
                  <AppText variant="h3" numberOfLines={1}>
                    {selectedAsset.name}
                  </AppText>
                  <AppText variant="caption" color={Colors.textMuted}>
                    {selectedAsset.symbol.toUpperCase()} · Rank #{selectedAsset.rank}
                  </AppText>
                </View>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear selected bubble"
                hitSlop={10}
                onPress={() => setSelectedId(null)}
                style={styles.clearButton}>
                <X color={Colors.textSecondary} size={16} />
              </Pressable>
            </View>

            <View style={styles.detailPriceRow}>
              <AppText variant="h2" style={styles.numeric}>
                {formatPrice(selectedAsset.price)}
              </AppText>
              <View style={[styles.changePill, { backgroundColor: selectedColors.bg }]}>
                {selectedChange !== null ? (
                  selectedPositive ? (
                    <ArrowUpRight color={selectedColors.color} size={15} strokeWidth={2.4} />
                  ) : (
                    <ArrowDownRight color={selectedColors.color} size={15} strokeWidth={2.4} />
                  )
                ) : null}
                <AppText variant="smallStrong" color={selectedColors.color}>
                  {formatPercent(selectedChange)} {timeframeLabels[timeframe]}
                </AppText>
              </View>
            </View>

            <View style={styles.detailStats}>
              <View style={styles.detailStat}>
                <AppText variant="caption" color={Colors.textMuted}>
                  MARKET CAP
                </AppText>
                <AppText variant="bodyStrong" style={styles.numeric}>
                  {formatCompactUsd(selectedAsset.marketCap)}
                </AppText>
              </View>
              <View style={styles.detailStatDivider} />
              <View style={styles.detailStat}>
                <AppText variant="caption" color={Colors.textMuted}>
                  24H VOLUME
                </AppText>
                <AppText variant="bodyStrong" style={styles.numeric}>
                  {formatCompactUsd(selectedAsset.volume24h)}
                </AppText>
              </View>
            </View>

            <Button
              title="View asset details"
              variant="secondary"
              size="sm"
              onPress={() =>
                router.push({ pathname: '/asset/[id]', params: { id: selectedAsset.id } })
              }
              style={styles.detailButton}
            />
          </>
        ) : (
          <View style={styles.emptyDetail}>
            <View style={styles.emptyDetailIcon}>
              <Bubbles color={Colors.teal} size={20} />
            </View>
            <View style={styles.emptyDetailText}>
              <AppText variant="h3">Tap a bubble to inspect it</AppText>
              <AppText variant="small" color={Colors.textSecondary}>
                Price, move and market stats will appear here.
              </AppText>
            </View>
          </View>
        )}
      </Card>

      <AppText variant="caption" color={Colors.textMuted} align="center" style={styles.footnote}>
        Updated {formatUpdatedAt(snapshot?.fetchedAt ?? new Date())}. Market data by CoinGecko.
        Informational only, not financial advice.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    marginTop: -2,
    marginBottom: Spacing.md,
  },
  staleBanner: {
    marginBottom: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    backgroundColor: Colors.warningSoft,
  },
  controlsCard: {
    gap: Spacing.md,
  },
  controlGroup: {
    gap: 7,
  },
  controlLabel: {
    letterSpacing: 0.8,
    fontSize: 10,
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 6,
  },
  segment: {
    flex: 1,
    minHeight: 38,
    paddingHorizontal: 4,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  segmentActive: {
    backgroundColor: Colors.teal,
    borderColor: Colors.teal,
  },
  segmentText: {
    textAlign: 'center',
  },
  metricText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 11,
    lineHeight: 15,
  },
  sectorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sectorChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectorChipActive: {
    backgroundColor: Colors.blueSoft,
    borderColor: 'rgba(59, 130, 246, 0.55)',
  },
  searchWrap: {
    marginTop: Spacing.md,
  },
  chartCard: {
    marginTop: Spacing.md,
    overflow: 'hidden',
  },
  chartTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    padding: Spacing.md + 2,
    paddingBottom: Spacing.sm,
  },
  chartTitleWrap: {
    flex: 1,
    gap: 3,
  },
  chartTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  chartArea: {
    width: '100%',
    minHeight: 330,
    backgroundColor: Colors.bgElevated,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  chartPlaceholder: {
    minHeight: 330,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    padding: Spacing.md + 2,
    paddingVertical: Spacing.sm + 3,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  detailCard: {
    marginTop: Spacing.md,
    gap: Spacing.md,
  },
  detailTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  detailAsset: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
    minWidth: 0,
  },
  detailLogoWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  detailLogo: {
    width: 40,
    height: 40,
  },
  detailNameWrap: {
    flex: 1,
    gap: 1,
    minWidth: 0,
  },
  clearButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface2,
  },
  detailPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.sm + 2,
  },
  changePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 5,
    borderRadius: Radius.pill,
  },
  detailStats: {
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: Colors.bgElevated,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
  },
  detailStat: {
    flex: 1,
    gap: 3,
  },
  detailStatDivider: {
    width: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.md,
  },
  detailButton: {
    alignSelf: 'flex-start',
  },
  emptyDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  emptyDetailIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface2,
  },
  emptyDetailText: {
    flex: 1,
    gap: 2,
  },
  numeric: {
    fontVariant: ['tabular-nums'],
  },
  footnote: {
    marginTop: Spacing.lg,
    lineHeight: 17,
  },
});
