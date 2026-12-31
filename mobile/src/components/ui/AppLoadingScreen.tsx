import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Colors } from '@/constants/theme';

const bftLogo = require('@/assets/brand/bft.png');

type AppLoadingScreenProps = {
  onReady?: () => void;
};

export function AppLoadingScreen({ onReady }: AppLoadingScreenProps) {
  const [spin] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 2400,
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== 'web',
      }),
    );
    animation.start();
    return () => animation.stop();
  }, [spin]);

  const rotateY = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View
      style={styles.root}
      onLayout={onReady}
      accessibilityRole="progressbar"
      accessibilityLabel="Loading NZVEDAZ Crypto Hub and Academy"
      testID="app-loading-screen">
      <View style={styles.glow} />
      <View style={styles.stage}>
        <Animated.View
          style={[
            styles.coin,
            {
              transform: [
                { perspective: 900 },
                { rotateX: '8deg' },
                { rotateY },
              ],
            },
          ]}>
          <Image source={bftLogo} style={styles.logo} resizeMode="contain" accessible={false} />
        </Animated.View>
      </View>
      <Text style={styles.caption}>NZVEDAZ CRYPTO HUB &amp; ACADEMY</Text>
      <Text style={styles.loading}>Loading…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.bg,
    paddingHorizontal: 24,
    gap: 10,
  },
  glow: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(245, 180, 0, 0.10)',
  },
  stage: {
    width: 176,
    height: 176,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coin: {
    width: 156,
    height: 156,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 156,
    height: 156,
  },
  caption: {
    marginTop: 12,
    color: Colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.8,
    textAlign: 'center',
  },
  loading: {
    color: Colors.textMuted,
    fontSize: 12,
    letterSpacing: 0.4,
  },
});
