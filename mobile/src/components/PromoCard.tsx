import { Image } from 'expo-image';
import { CalendarDays, ExternalLink, Megaphone } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { formatShortDate } from '@/lib/format';
import type { Promotion } from '@/types';
import { AppText } from './ui/AppText';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { Card } from './ui/Card';

type PromoCardProps = {
  promotion: Promotion;
  onOpenLink?: (url: string) => void;
};

export function PromoCard({ promotion, onOpenLink }: PromoCardProps) {
  const image = promotion.images[0]?.publicUrl;
  const eventDate = formatShortDate(promotion.eventDate);

  return (
    <Card padded={false} style={styles.card}>
      {image ? (
        <Image
          source={{ uri: image }}
          alt={promotion.title}
          style={styles.image}
          contentFit="cover"
          transition={200}
          accessibilityLabel={promotion.title}
        />
      ) : (
        <View style={styles.placeholder}>
          <Megaphone color={Colors.teal} size={28} />
        </View>
      )}
      <View style={styles.body}>
        <View style={styles.badges}>
          <Badge label={promotion.audience === 'mentee' ? 'Mentees' : 'Community'} tone="teal" />
          {eventDate ? <Badge label={eventDate} tone="blue" /> : null}
        </View>
        <AppText variant="h3">{promotion.title}</AppText>
        {promotion.description ? (
          <AppText variant="small" color={Colors.textSecondary}>
            {promotion.description}
          </AppText>
        ) : null}
        {eventDate ? (
          <View style={styles.dateRow}>
            <CalendarDays color={Colors.textMuted} size={14} />
            <AppText variant="caption" color={Colors.textMuted}>
              {eventDate}
            </AppText>
          </View>
        ) : null}
        {promotion.link && onOpenLink ? (
          <Button
            title="Open link"
            variant="secondary"
            size="sm"
            icon={ExternalLink}
            iconPosition="right"
            onPress={() => onOpenLink(promotion.link as string)}
            style={styles.action}
          />
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: Colors.surface2,
  },
  placeholder: {
    width: '100%',
    height: 96,
    backgroundColor: Colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  action: {
    alignSelf: 'flex-start',
    marginTop: 4,
    borderRadius: Radius.sm,
  },
});
