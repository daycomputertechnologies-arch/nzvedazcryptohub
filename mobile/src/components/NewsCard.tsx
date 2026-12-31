import { ArrowUpRight } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';
import { formatRelativeTime } from '@/lib/format';
import type { NewsItem } from '@/types';
import { AppText } from './ui/AppText';
import { Badge } from './ui/Badge';
import { PressableCard } from './ui/Card';

type NewsCardProps = {
  item: NewsItem;
  onPress: () => void;
  featured?: boolean;
};

export function NewsCard({ item, onPress, featured = false }: NewsCardProps) {
  return (
    <PressableCard onPress={onPress} style={styles.card} accessibilityLabel={`Read ${item.title}`}>
      <View style={styles.metaRow}>
        <View style={styles.sourceRow}>
          <View style={styles.dot} />
          <AppText variant="eyebrow" color={Colors.teal} numberOfLines={1} style={styles.source}>
            {item.source}
          </AppText>
        </View>
        <AppText variant="caption" color={Colors.textMuted}>
          {formatRelativeTime(item.publishedAt)}
        </AppText>
      </View>

      <AppText variant={featured ? 'h2' : 'h3'} numberOfLines={featured ? 4 : 3}>
        {item.title}
      </AppText>

      {item.excerpt ? (
        <AppText
          variant="small"
          color={Colors.textSecondary}
          numberOfLines={featured ? 4 : 2}>
          {item.excerpt}
        </AppText>
      ) : null}

      <View style={styles.footer}>
        <View style={styles.tags}>
          {item.categories.slice(0, 2).map((category) => (
            <Badge key={category} label={category} tone="neutral" />
          ))}
        </View>
        <View style={styles.readMore}>
          <AppText variant="caption" color="#93C5FD" style={styles.readText}>
            Read
          </AppText>
          <ArrowUpRight color="#93C5FD" size={14} strokeWidth={2.2} />
        </View>
      </View>
    </PressableCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.teal,
  },
  source: {
    flexShrink: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    marginTop: 2,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    flex: 1,
  },
  readMore: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  readText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 12,
    letterSpacing: 0.2,
  },
});
