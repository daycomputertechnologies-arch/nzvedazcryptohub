import { Image } from 'expo-image';
import { ExternalLink } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StackHeader } from '@/components/ui/Headers';
import { Screen } from '@/components/ui/Screen';
import { Colors, Spacing } from '@/constants/theme';
import { ecosystemLogos } from '@/content/brandAssets';
import { ecosystemProfiles } from '@/content/ecosystem';
import { openExternal } from '@/lib/openExternal';

export default function EcosystemScreen() {
  const products = ecosystemProfiles.filter((profile) => profile.kind === 'product');
  const initiatives = ecosystemProfiles.filter((profile) => profile.kind === 'initiative');

  return (
    <Screen edges={['top', 'bottom']}>
      <StackHeader title="Ecosystem" subtitle="Products & community initiatives" />

      <AppText variant="h1" style={styles.title}>
        The NZVEDAZ ecosystem
      </AppText>
      <AppText variant="body" color={Colors.textSecondary} style={styles.subtitle}>
        The tokens, tools and community initiatives connected to NZVEDAZ Crypto Hub & Academy.
        Official links and assets appear only once verified.
      </AppText>

      <AppText variant="eyebrow" color={Colors.teal} style={styles.sectionLabel}>
        Products
      </AppText>
      <View style={styles.list}>
        {products.map((profile) => (
          <Card key={profile.slug} style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.logoWrap}>
                <Image
                  source={ecosystemLogos[profile.slug]}
                  alt={profile.name}
                  style={styles.logo}
                  contentFit="contain"
                  transition={150}
                />
              </View>
              <View style={styles.cardTitleWrap}>
                <Badge label={profile.tag} tone="blue" />
                <AppText variant="h2">{profile.name}</AppText>
              </View>
            </View>
            <AppText variant="smallStrong" color={Colors.textSecondary}>
              {profile.role}
            </AppText>
            <AppText variant="small" color={Colors.textSecondary}>
              {profile.intro}
            </AppText>
            {profile.links.length > 0 ? (
              <View style={styles.linkRow}>
                {profile.links.map((link) => (
                  <Button
                    key={link.href}
                    title={link.label}
                    variant="secondary"
                    size="sm"
                    icon={ExternalLink}
                    iconPosition="right"
                    onPress={() => openExternal(link.href)}
                  />
                ))}
              </View>
            ) : (
              <AppText variant="caption" color={Colors.textMuted}>
                Official links pending confirmation.
              </AppText>
            )}
          </Card>
        ))}
      </View>

      <AppText variant="eyebrow" color={Colors.teal} style={styles.sectionLabel}>
        Community initiatives
      </AppText>
      <View style={styles.list}>
        {initiatives.map((profile) => (
          <Card key={profile.slug} style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.logoWrap}>
                <Image
                  source={ecosystemLogos[profile.slug]}
                  alt={profile.name}
                  style={styles.logo}
                  contentFit="contain"
                  transition={150}
                />
              </View>
              <View style={styles.cardTitleWrap}>
                <Badge label={profile.tag} tone="teal" />
                <AppText variant="h2">{profile.name}</AppText>
              </View>
            </View>
            <AppText variant="smallStrong" color={Colors.textSecondary}>
              {profile.role}
            </AppText>
            <AppText variant="small" color={Colors.textSecondary}>
              {profile.intro}
            </AppText>
            {profile.links.length > 0 ? (
              <View style={styles.linkRow}>
                {profile.links.map((link) => (
                  <Button
                    key={link.href}
                    title={link.label}
                    variant="secondary"
                    size="sm"
                    icon={ExternalLink}
                    iconPosition="right"
                    onPress={() => openExternal(link.href)}
                  />
                ))}
              </View>
            ) : (
              <AppText variant="caption" color={Colors.textMuted}>
                Official links pending confirmation.
              </AppText>
            )}
          </Card>
        ))}
      </View>

      <AppText variant="caption" color={Colors.textMuted} align="center" style={styles.footnote}>
        Ecosystem profiles are informational. Nothing here is financial advice or an endorsement.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    marginTop: Spacing.xs,
  },
  subtitle: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  sectionLabel: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm + 2,
  },
  list: {
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  card: {
    gap: Spacing.sm + 2,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  logoWrap: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: Colors.surface2,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logo: {
    width: 56,
    height: 56,
    borderRadius: 12,
  },
  cardTitleWrap: {
    flex: 1,
    gap: 5,
    minWidth: 0,
  },
  linkRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: 2,
  },
  footnote: {
    marginTop: Spacing.sm,
    lineHeight: 17,
  },
});
