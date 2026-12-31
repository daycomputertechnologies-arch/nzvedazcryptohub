import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  ArrowUpRight,
  BookOpen,
  Bubbles,
  CalendarDays,
  CreditCard,
  Megaphone,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react-native';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { NewsCard } from '@/components/NewsCard';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { BrandLogo, BrandLockup } from '@/components/ui/Brand';
import { Button } from '@/components/ui/Button';
import { Card, PressableCard } from '@/components/ui/Card';
import { ErrorView, LoadingView } from '@/components/ui/StateViews';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { ecosystemProfiles } from '@/content/ecosystem';
import { getCourse, toCourseSummary } from '@/content/learn';
import { ecosystemLogos } from '@/content/brandAssets';
import { fetchMarkets, fetchNews, getCachedMarkets, getCachedNews, siteUrl } from '@/lib/api';
import { formatCompactUsd, formatPercent, formatPrice } from '@/lib/format';
import { useRemoteData } from '@/lib/hooks/useRemoteData';
import { openExternal } from '@/lib/openExternal';
import { useProgress } from '@/lib/progress';

type ToolItem = {
  key: string;
  title: string;
  caption: string;
  icon: typeof Bubbles;
  color: string;
  onPress: () => void;
  external?: boolean;
};

export default function HomeScreen() {
  const router = useRouter();
  const { completedCount } = useProgress();
  const markets = useRemoteData(fetchMarkets, getCachedMarkets());
  const news = useRemoteData(fetchNews, getCachedNews());

  const snapshot = markets.data;
  const topAssets = snapshot?.topAssets.slice(0, 5) ?? [];
  const global = snapshot?.global ?? null;
  const featuredCourse = getCourse('introduction-to-cryptocurrency');
  const featuredSummary = featuredCourse ? toCourseSummary(featuredCourse) : null;

  const refreshing = markets.refreshing || news.refreshing;
  const onRefresh = () => {
    markets.refresh();
    news.refresh();
  };

  const tools: ToolItem[] = [
    {
      key: 'bubbles',
      title: 'Crypto Bubbles',
      caption: 'Visualise the market by size and momentum.',
      icon: Bubbles,
      color: Colors.teal,
      onPress: () => router.push('/bubbles'),
    },
    {
      key: 'promotions',
      title: 'Promotions',
      caption: 'Community news, events and offers.',
      icon: Megaphone,
      color: '#93C5FD',
      onPress: () => router.push('/promotions'),
    },
    {
      key: 'ecosystem',
      title: 'Ecosystem',
      caption: 'Big Five Token, BabyBFT, Swap and initiatives.',
      icon: Sparkles,
      color: Colors.teal,
      onPress: () => router.push('/ecosystem'),
    },
    {
      key: 'calendar',
      title: 'Economic Calendar',
      caption: 'Macro events that move markets.',
      icon: CalendarDays,
      color: '#93C5FD',
      onPress: () => openExternal(siteUrl('/calendar')),
      external: true,
    },
    {
      key: 'coaching',
      title: 'Coach Booking',
      caption: 'Book a one-on-one coaching session.',
      icon: Users,
      color: Colors.teal,
      onPress: () => openExternal(siteUrl('/team#booking-heading')),
      external: true,
    },
    {
      key: 'checkout',
      title: 'Checkout',
      caption: 'Enrol in courses and membership on the website.',
      icon: CreditCard,
      color: '#93C5FD',
      onPress: () => openExternal(siteUrl('/checkout')),
      external: true,
    },
  ];

  const toolRows: ToolItem[][] = [];
  for (let index = 0; index < tools.length; index += 2) {
    toolRows.push(tools.slice(index, index + 2));
  }

  return (
    <Screen
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={Colors.teal}
          colors={[Colors.teal]}
          progressBackgroundColor={Colors.surface}
        />
      }>
      <View style={styles.topBar}>
        <BrandLockup />
        <View style={styles.liveRow}>
          <View style={styles.liveDot} />
          <AppText variant="caption" color={Colors.textSecondary} style={styles.liveText}>
            LIVE DATA
          </AppText>
        </View>
      </View>

      <LinearGradient
        colors={['rgba(59, 130, 246, 0.30)', 'rgba(20, 184, 166, 0.12)', 'rgba(14, 23, 41, 0.98)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}>
        <Image
          source={require('@/assets/brand/hub-logo-transparent.png')}
          alt=""
          style={styles.heroWatermark}
          contentFit="contain"
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        />
        <AppText variant="eyebrow" color={Colors.textSecondary}>
          African-rooted. Globally connected.
        </AppText>
        <AppText variant="display" style={styles.heroTitle}>
          Understand Crypto.{' '}
          <AppText variant="display" color="#5EEAD4">
            Navigate Blockchain.
          </AppText>{' '}
          Build the Future.
        </AppText>
        <AppText variant="small" color={Colors.textSecondary} style={styles.heroCopy}>
          Cryptocurrency intelligence, blockchain education, market insights and ecosystem
          developments in one place.
        </AppText>

        <View style={styles.heroActions}>
          <Button
            title="Explore Markets"
            icon={TrendingUp}
            onPress={() => router.push('/markets')}
            style={styles.heroButton}
          />
          <Button
            title="Start Learning"
            variant="secondary"
            icon={BookOpen}
            onPress={() => router.push('/learn')}
            style={styles.heroButton}
          />
        </View>

        <View style={styles.heroChips}>
          {['Markets', 'News', 'Education'].map((chip) => (
            <View key={chip} style={styles.heroChip}>
              <AppText variant="caption" color={Colors.textSecondary} style={styles.chipText}>
                {chip}
              </AppText>
            </View>
          ))}
        </View>
      </LinearGradient>

      <View style={styles.section}>
        <SectionHeader
          title="Market Pulse"
          actionLabel="See all markets"
          onAction={() => router.push('/markets')}
        />
        {markets.loading && !snapshot ? (
          <Card>
            <LoadingView label="Loading live market data…" compact />
          </Card>
        ) : markets.error && !snapshot ? (
          <ErrorView
            title="Market data unavailable"
            message={markets.error}
            onRetry={markets.refresh}
          />
        ) : snapshot ? (
          <>
            <Card style={styles.globalCard}>
              <View style={styles.globalStat}>
                <AppText variant="caption" color={Colors.textMuted}>
                  TOTAL MARKET CAP
                </AppText>
                <AppText variant="h3">
                  {global ? formatCompactUsd(global.totalMarketCapUsd) : '—'}
                </AppText>
                {global ? (
                  <AppText
                    variant="caption"
                    color={global.marketCapChange24hPct >= 0 ? Colors.positive : Colors.negative}>
                    {formatPercent(global.marketCapChange24hPct)} 24h
                  </AppText>
                ) : null}
              </View>
              <View style={styles.globalDivider} />
              <View style={styles.globalStat}>
                <AppText variant="caption" color={Colors.textMuted}>
                  24H VOLUME
                </AppText>
                <AppText variant="h3">
                  {global ? formatCompactUsd(global.totalVolume24hUsd) : '—'}
                </AppText>
                <AppText variant="caption" color={Colors.textMuted}>
                  Across all assets
                </AppText>
              </View>
              <View style={styles.globalDivider} />
              <View style={styles.globalStat}>
                <AppText variant="caption" color={Colors.textMuted}>
                  BTC DOMINANCE
                </AppText>
                <AppText variant="h3">
                  {global ? `${global.btcDominancePct.toFixed(1)}%` : '—'}
                </AppText>
                <AppText variant="caption" color={Colors.textMuted}>
                  Share of market cap
                </AppText>
              </View>
            </Card>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.tickerRow}>
              {topAssets.map((asset) => {
                const change = asset.change24h;
                const positive = change !== null && change >= 0;
                const changeColor =
                  change === null ? Colors.textMuted : positive ? Colors.positive : Colors.negative;
                return (
                  <PressableCard
                    key={asset.id}
                    onPress={() => router.push({ pathname: '/asset/[id]', params: { id: asset.id } })}
                    style={styles.tickerCard}
                    accessibilityLabel={`View ${asset.name}`}>
                    <View style={styles.tickerTop}>
                      <Image
                        source={{ uri: asset.image }}
                        alt={asset.name}
                        style={styles.tickerLogo}
                        contentFit="contain"
                        transition={150}
                      />
                      <AppText variant="smallStrong">{asset.symbol.toUpperCase()}</AppText>
                    </View>
                    <AppText variant="bodyStrong" numberOfLines={1} style={styles.tickerPrice}>
                      {formatPrice(asset.price)}
                    </AppText>
                    <AppText variant="caption" color={changeColor} style={styles.tickerChange}>
                      {formatPercent(change)}
                    </AppText>
                  </PressableCard>
                );
              })}
            </ScrollView>
          </>
        ) : null}
      </View>

      <View style={styles.section}>
        <SectionHeader title="Explore the Hub" />
        <View style={styles.toolRows}>
          {toolRows.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.toolRow}>
              {row.map((tool) => {
                const Icon = tool.icon;
                return (
                  <PressableCard
                    key={tool.key}
                    onPress={tool.onPress}
                    style={styles.toolCard}
                    accessibilityLabel={tool.title}>
                    <View style={styles.toolTop}>
                      <View style={styles.toolIconWrap}>
                        <Icon color={tool.color} size={20} strokeWidth={2} />
                      </View>
                      {tool.external ? (
                        <ArrowUpRight color={Colors.textMuted} size={16} />
                      ) : null}
                    </View>
                    <AppText variant="h3">{tool.title}</AppText>
                    <AppText variant="caption" color={Colors.textSecondary} style={styles.toolCaption}>
                      {tool.caption}
                    </AppText>
                  </PressableCard>
                );
              })}
              {row.length === 1 ? <View style={styles.toolSpacer} /> : null}
            </View>
          ))}
        </View>
      </View>

      {featuredSummary ? (
        <View style={styles.section}>
          <SectionHeader
            title="Featured Course"
            actionLabel="All courses"
            onAction={() => router.push('/learn')}
          />
          <LinearGradient
            colors={['rgba(20, 184, 166, 0.18)', 'rgba(14, 23, 41, 0.96)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.courseCard}>
            <View style={styles.courseTop}>
              <Badge label={featuredSummary.level} tone="teal" />
              <Badge label="Free to start" tone="blue" />
            </View>
            <AppText variant="h2">{featuredSummary.title}</AppText>
            <AppText variant="small" color={Colors.textSecondary}>
              {featuredSummary.description}
            </AppText>
            <View style={styles.courseMeta}>
              <AppText variant="caption" color={Colors.textMuted}>
                {featuredSummary.lessonCount} lessons
              </AppText>
              <View style={styles.metaDot} />
              <AppText variant="caption" color={Colors.textMuted}>
                {featuredSummary.totalMinutes} min
              </AppText>
              <View style={styles.metaDot} />
              <AppText variant="caption" color={Colors.textMuted}>
                {featuredSummary.publicLessonCount} free lessons
              </AppText>
            </View>
            <Button
              title={
                completedCount(featuredSummary.slug, featuredSummary.lessonCount) > 0
                  ? 'Continue course'
                  : 'Start course'
              }
              icon={BookOpen}
              onPress={() =>
                router.push({
                  pathname: '/course/[slug]',
                  params: { slug: featuredSummary.slug },
                })
              }
              style={styles.courseButton}
              fullWidth
            />
          </LinearGradient>
        </View>
      ) : null}

      <View style={styles.section}>
        <SectionHeader
          title="Latest News"
          actionLabel="News Centre"
          onAction={() => router.push('/news')}
        />
        {news.loading && !news.data ? (
          <Card>
            <LoadingView label="Loading latest headlines…" compact />
          </Card>
        ) : news.error && !news.data ? (
          <ErrorView
            title="News unavailable"
            message={news.error}
            onRetry={news.refresh}
          />
        ) : news.data && news.data.length > 0 ? (
          <View style={styles.stack}>
            {news.data.slice(0, 2).map((item) => (
              <NewsCard key={item.id} item={item} onPress={() => openExternal(item.link)} />
            ))}
          </View>
        ) : (
          <Card>
            <AppText variant="small" color={Colors.textSecondary}>
              No headlines available right now. Pull down to refresh.
            </AppText>
          </Card>
        )}
      </View>

      <View style={styles.section}>
        <SectionHeader
          title="Ecosystem"
          actionLabel="Explore"
          onAction={() => router.push('/ecosystem')}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.ecosystemRow}>
          {ecosystemProfiles.map((profile) => (
            <PressableCard
              key={profile.slug}
              onPress={() => router.push('/ecosystem')}
              style={styles.ecosystemCard}
              accessibilityLabel={profile.name}>
              <Image
                source={ecosystemLogos[profile.slug]}
                alt={profile.name}
                style={styles.ecosystemLogo}
                contentFit="contain"
                transition={150}
              />
              <AppText variant="smallStrong" numberOfLines={2} style={styles.ecosystemName}>
                {profile.name}
              </AppText>
              <AppText variant="caption" color={Colors.textMuted}>
                {profile.tag}
              </AppText>
            </PressableCard>
          ))}
        </ScrollView>
      </View>

      <Card style={styles.disclaimer}>
        <View style={styles.disclaimerTop}>
          <BrandLogo size={30} />
          <AppText variant="smallStrong">NZVEDAZ Crypto Hub & Academy</AppText>
        </View>
        <AppText variant="caption" color={Colors.textMuted} style={styles.disclaimerText}>
          Educational and market information only. Nothing here is financial advice. Market data is
          provided for informational purposes and may be delayed or aggregated. Data by CoinGecko.
        </AppText>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing.md,
  },
  liveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.positive,
  },
  liveText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 9,
    letterSpacing: 1,
  },
  hero: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.28)',
    padding: Spacing.xl,
    overflow: 'hidden',
    gap: Spacing.md,
  },
  heroWatermark: {
    position: 'absolute',
    width: 250,
    height: 250,
    right: -78,
    bottom: -86,
    opacity: 0.12,
  },
  heroTitle: {
    fontSize: 30,
    lineHeight: 36,
    marginTop: -2,
  },
  heroCopy: {
    marginTop: -4,
    maxWidth: 520,
  },
  heroActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  heroButton: {
    flexGrow: 1,
    flexBasis: 150,
  },
  heroChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: 2,
  },
  heroChip: {
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: 'rgba(10, 18, 34, 0.72)',
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
  },
  chipText: {
    fontFamily: 'Poppins_500Medium',
  },
  section: {
    marginTop: Spacing.xl,
  },
  globalCard: {
    flexDirection: 'row',
    alignItems: 'stretch',
    paddingVertical: Spacing.md + 2,
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  globalStat: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  globalDivider: {
    width: 1,
    backgroundColor: Colors.border,
  },
  tickerRow: {
    gap: Spacing.sm,
    paddingTop: Spacing.md,
    paddingRight: Spacing.sm,
  },
  tickerCard: {
    width: 148,
    padding: Spacing.md,
    gap: 4,
  },
  tickerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: 2,
  },
  tickerLogo: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  tickerPrice: {
    fontVariant: ['tabular-nums'],
  },
  tickerChange: {
    fontFamily: 'Poppins_600SemiBold',
  },
  toolRows: {
    gap: Spacing.sm + 2,
  },
  toolRow: {
    flexDirection: 'row',
    gap: Spacing.sm + 2,
  },
  toolCard: {
    flex: 1,
    gap: 6,
    padding: Spacing.md + 2,
    minHeight: 122,
  },
  toolSpacer: {
    flex: 1,
  },
  toolTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  toolIconWrap: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface2,
  },
  toolCaption: {
    lineHeight: 17,
  },
  courseCard: {
    borderRadius: Radius.lg + 2,
    borderWidth: 1,
    borderColor: 'rgba(20, 184, 166, 0.28)',
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  courseTop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  courseMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: Colors.textMuted,
  },
  courseButton: {
    marginTop: Spacing.xs,
  },
  stack: {
    gap: Spacing.sm + 2,
  },
  ecosystemRow: {
    gap: Spacing.sm + 2,
    paddingRight: Spacing.sm,
  },
  ecosystemCard: {
    width: 132,
    alignItems: 'center',
    gap: 6,
    padding: Spacing.md,
  },
  ecosystemLogo: {
    width: 52,
    height: 52,
    borderRadius: 14,
    marginBottom: 2,
  },
  ecosystemName: {
    textAlign: 'center',
    minHeight: 36,
  },
  disclaimer: {
    marginTop: Spacing.xl,
    gap: Spacing.sm,
    backgroundColor: Colors.bgElevated,
  },
  disclaimerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  disclaimerText: {
    lineHeight: 17,
  },
});
