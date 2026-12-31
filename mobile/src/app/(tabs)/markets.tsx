import { useRouter } from 'expo-router';
import { RefreshCw, SearchX, TrendingDown, TrendingUp } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AssetRow } from '@/components/AssetRow';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { IconButton, PageHeader } from '@/components/ui/Headers';
import { SearchInput } from '@/components/ui/SearchInput';
import { EmptyView, ErrorView, LoadingView } from '@/components/ui/StateViews';
import { Colors, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { fetchMarkets, getCachedMarkets } from '@/lib/api';
import { formatCompactUsd, formatPercent, formatUpdatedAt } from '@/lib/format';
import { useRemoteData } from '@/lib/hooks/useRemoteData';

type FilterKey = 'top' | 'gainers' | 'losers';

const filters: { key: FilterKey; label: string }[] = [
  { key: 'top', label: 'Top 100' },
  { key: 'gainers', label: 'Top Gainers' },
  { key: 'losers', label: 'Top Losers' },
];

export default function MarketsScreen() {
  const router = useRouter();
  const markets = useRemoteData(fetchMarkets, getCachedMarkets());
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterKey>('top');

  const snapshot = markets.data;
  const global = snapshot?.global ?? null;

  const assets = useMemo(() => {
    if (!snapshot) return [];
    const lowered = query.trim().toLowerCase();
    if (lowered) {
      return snapshot.topAssets.filter((asset) =>
        `${asset.name} ${asset.symbol}`.toLowerCase().includes(lowered),
      );
    }
    if (filter === 'gainers') return snapshot.topGainers;
    if (filter === 'losers') return snapshot.topLosers;
    return snapshot.topAssets;
  }, [snapshot, query, filter]);

  const stats = [
    {
      label: 'Total market cap',
      value: global ? formatCompactUsd(global.totalMarketCapUsd) : '—',
      sub: global ? `${formatPercent(global.marketCapChange24hPct)} 24h` : '',
      subColor:
        global && global.marketCapChange24hPct < 0 ? Colors.negative : Colors.positive,
    },
    {
      label: '24h volume',
      value: global ? formatCompactUsd(global.totalVolume24hUsd) : '—',
      sub: 'Across all assets',
      subColor: Colors.textMuted,
    },
    {
      label: 'BTC dominance',
      value: global ? `${global.btcDominancePct.toFixed(1)}%` : '—',
      sub: 'Share of market cap',
      subColor: Colors.textMuted,
    },
    {
      label: 'Market cap change',
      value: global ? formatPercent(global.marketCapChange24hPct) : '—',
      sub: 'Last 24 hours',
      subColor: Colors.textMuted,
    },
  ];

  const header = (
    <View>
      <PageHeader
        eyebrow="Intelligence"
        title="Markets"
        subtitle="Live prices, movers and global crypto market stats."
        right={
          <IconButton
            accessibilityLabel="Refresh markets"
            onPress={markets.refresh}
            icon={<RefreshCw color={Colors.text} size={18} />}
          />
        }
      />

      {markets.error && snapshot ? (
        <Pressable onPress={markets.refresh} style={styles.staleBanner}>
          <AppText variant="caption" color="#FBBF24">
            Could not refresh live data. Showing the most recent snapshot. Tap to retry.
          </AppText>
        </Pressable>
      ) : null}

      {markets.loading && !snapshot ? (
        <Card style={styles.loadingCard}>
          <LoadingView label="Loading live market data…" />
        </Card>
      ) : markets.error && !snapshot ? (
        <ErrorView
          title="Market data unavailable"
          message={markets.error}
          onRetry={markets.refresh}
        />
      ) : snapshot ? (
        <>
          <Card style={styles.statsCard}>
            <View style={styles.statsGrid}>
              {stats.map((stat) => (
                <View key={stat.label} style={styles.stat}>
                  <AppText variant="caption" color={Colors.textMuted} style={styles.statLabel}>
                    {stat.label.toUpperCase()}
                  </AppText>
                  <AppText variant="h3" style={styles.statValue}>
                    {stat.value}
                  </AppText>
                  <AppText variant="caption" color={stat.subColor}>
                    {stat.sub}
                  </AppText>
                </View>
              ))}
            </View>
            <View style={styles.updatedRow}>
              <View style={styles.liveDot} />
              <AppText variant="caption" color={Colors.textMuted}>
                Updated {formatUpdatedAt(snapshot.fetchedAt)} · Data by CoinGecko
              </AppText>
            </View>
          </Card>

          <View style={styles.searchWrap}>
            <SearchInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search assets by name or symbol"
            />
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}>
            {filters.map((item) => {
              const active = filter === item.key && !query.trim();
              return (
                <Pressable
                  key={item.key}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => {
                    setQuery('');
                    setFilter(item.key);
                  }}
                  style={({ pressed }) => [
                    styles.filterChip,
                    active && styles.filterChipActive,
                    pressed && { opacity: 0.75 },
                  ]}>
                  {item.key === 'gainers' ? (
                    <TrendingUp
                      color={active ? '#93C5FD' : Colors.textMuted}
                      size={14}
                      strokeWidth={2.2}
                    />
                  ) : item.key === 'losers' ? (
                    <TrendingDown
                      color={active ? '#93C5FD' : Colors.textMuted}
                      size={14}
                      strokeWidth={2.2}
                    />
                  ) : null}
                  <AppText
                    variant="smallStrong"
                    color={active ? '#93C5FD' : Colors.textSecondary}>
                    {item.label}
                  </AppText>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.listMetaRow}>
            <AppText variant="caption" color={Colors.textMuted} style={styles.listMetaText}>
              {query.trim()
                ? `Results for “${query.trim()}”`
                : filter === 'gainers'
                  ? 'Top 24h gainers'
                  : filter === 'losers'
                    ? 'Top 24h losers'
                    : 'Top assets by market cap'}
            </AppText>
            <AppText variant="caption" color={Colors.textSecondary}>
              {assets.length} {assets.length === 1 ? 'asset' : 'assets'}
            </AppText>
          </View>
        </>
      ) : null}
    </View>
  );

  const showEmpty = Boolean(snapshot) && !markets.loading && assets.length === 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <FlatList
        data={assets}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <AssetRow
            asset={item}
            onPress={() => router.push({ pathname: '/asset/[id]', params: { id: item.id } })}
          />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={header}
        ListEmptyComponent={
          showEmpty ? (
            <EmptyView
              icon={<SearchX color={Colors.textMuted} size={22} />}
              title={query.trim() ? 'No matching assets' : 'No assets in this view'}
              message={
                query.trim()
                  ? 'Try a different name or ticker symbol from the top 100.'
                  : 'Pull down to refresh market data.'
              }
            />
          ) : undefined
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={markets.refreshing}
            onRefresh={markets.refresh}
            tintColor={Colors.teal}
            colors={[Colors.teal]}
            progressBackgroundColor={Colors.surface}
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  listContent: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxl + Spacing.lg,
  },
  staleBanner: {
    marginBottom: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    backgroundColor: Colors.warningSoft,
  },
  loadingCard: {
    marginTop: Spacing.sm,
  },
  statsCard: {
    gap: Spacing.md,
    padding: Spacing.lg,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: Spacing.lg,
    columnGap: Spacing.md,
  },
  stat: {
    flexBasis: '46%',
    flexGrow: 1,
    gap: 2,
  },
  statLabel: {
    letterSpacing: 0.8,
    fontSize: 10,
  },
  statValue: {
    fontVariant: ['tabular-nums'],
    marginTop: 1,
  },
  updatedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.sm + 2,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.positive,
  },
  searchWrap: {
    marginTop: Spacing.lg,
  },
  filterRow: {
    gap: Spacing.sm,
    paddingTop: Spacing.md,
    paddingBottom: 2,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: 9,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  filterChipActive: {
    borderColor: 'rgba(59, 130, 246, 0.55)',
    backgroundColor: Colors.blueSoft,
  },
  listMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm + 2,
  },
  listMetaText: {
    flex: 1,
  },
  separator: {
    height: Spacing.sm,
  },
});
