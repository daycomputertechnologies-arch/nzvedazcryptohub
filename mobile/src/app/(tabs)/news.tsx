import { RefreshCw, SearchX } from 'lucide-react-native';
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

import { NewsCard } from '@/components/NewsCard';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { IconButton, PageHeader } from '@/components/ui/Headers';
import { SearchInput } from '@/components/ui/SearchInput';
import { EmptyView, ErrorView, LoadingView } from '@/components/ui/StateViews';
import { Colors, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { fetchNews, getCachedNews } from '@/lib/api';
import { useRemoteData } from '@/lib/hooks/useRemoteData';
import { openExternal } from '@/lib/openExternal';
import type { NewsCategory } from '@/types';

const categories: ('All' | NewsCategory)[] = [
  'All',
  'Bitcoin & Ethereum',
  'BNB',
  'Altcoins',
  'DeFi & Web3',
  'Regulation',
  'Blockchain & Tech',
];

export default function NewsScreen() {
  const news = useRemoteData(fetchNews, getCachedNews());
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | NewsCategory>('All');

  const items = useMemo(() => news.data ?? [], [news.data]);

  const filtered = useMemo(() => {
    const lowered = query.trim().toLowerCase();
    return items.filter((item) => {
      if (category !== 'All' && !item.categories.includes(category)) return false;
      if (!lowered) return true;
      return `${item.title} ${item.excerpt} ${item.source}`.toLowerCase().includes(lowered);
    });
  }, [items, category, query]);

  const header = (
    <View>
      <PageHeader
        eyebrow="Intelligence"
        title="News Centre"
        subtitle="Headlines from reputable publishers with source attribution and links to the original reporting."
        right={
          <IconButton
            accessibilityLabel="Refresh news"
            onPress={news.refresh}
            icon={<RefreshCw color={Colors.text} size={18} />}
          />
        }
      />

      {news.error && news.data ? (
        <Pressable onPress={news.refresh} style={styles.staleBanner}>
          <AppText variant="caption" color="#FBBF24">
            Could not refresh headlines. Showing the latest loaded stories. Tap to retry.
          </AppText>
        </Pressable>
      ) : null}

      {news.loading && !news.data ? (
        <Card style={styles.loadingCard}>
          <LoadingView label="Aggregating crypto headlines…" />
        </Card>
      ) : news.error && !news.data ? (
        <ErrorView
          title="News unavailable"
          message={news.error}
          onRetry={news.refresh}
        />
      ) : news.data ? (
        <>
          <SearchInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search headlines, sources or topics"
          />

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}>
            {categories.map((item) => {
              const active = category === item;
              return (
                <Pressable
                  key={item}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setCategory(item)}
                  style={({ pressed }) => [
                    styles.filterChip,
                    active && styles.filterChipActive,
                    pressed && { opacity: 0.75 },
                  ]}>
                  <AppText
                    variant="smallStrong"
                    color={active ? '#93C5FD' : Colors.textSecondary}>
                    {item === 'All' ? 'All news' : item}
                  </AppText>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.listMetaRow}>
            <AppText variant="caption" color={Colors.textMuted} style={styles.listMetaText}>
              {query.trim() || category !== 'All'
                ? 'Filtered headlines'
                : 'Latest headlines from Cointelegraph, Decrypt and The Block'}
            </AppText>
            <AppText variant="caption" color={Colors.textSecondary}>
              {filtered.length} of {items.length}
            </AppText>
          </View>
        </>
      ) : null}
    </View>
  );

  const showEmpty =
    Boolean(news.data) && !news.loading && !news.error && filtered.length === 0 && items.length >= 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <NewsCard item={item} onPress={() => openExternal(item.link)} />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={header}
        ListEmptyComponent={
          showEmpty ? (
            <EmptyView
              icon={<SearchX color={Colors.textMuted} size={22} />}
              title={items.length === 0 ? 'No headlines right now' : 'No matching stories'}
              message={
                items.length === 0
                  ? 'Pull down to refresh, or check back shortly.'
                  : 'Try another category, a shorter search phrase, or clear the filters.'
              }
            />
          ) : undefined
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={news.refreshing}
            onRefresh={news.refresh}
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
  filterRow: {
    gap: Spacing.sm,
    paddingTop: Spacing.md,
    paddingBottom: 2,
  },
  filterChip: {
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
    height: Spacing.sm + 2,
  },
});
