import { Poppins_400Regular } from '@expo-google-fonts/poppins/400Regular';
import { Poppins_500Medium } from '@expo-google-fonts/poppins/500Medium';
import { Poppins_600SemiBold } from '@expo-google-fonts/poppins/600SemiBold';
import { Poppins_700Bold } from '@expo-google-fonts/poppins/700Bold';
import { useFonts } from 'expo-font';
import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState, type PropsWithChildren } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppLoadingScreen } from '@/components/ui/AppLoadingScreen';
import { Colors } from '@/constants/theme';
import { AuthProvider, useAuth } from '@/lib/auth/context';
import { ProgressProvider, useProgress } from '@/lib/progress';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

const MIN_LOADING_SCREEN_MS = 900;

const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: Colors.blue,
    background: Colors.bg,
    card: Colors.bgElevated,
    text: Colors.text,
    border: Colors.border,
    notification: Colors.teal,
  },
};

function BootstrapGate({
  children,
  onReady,
}: PropsWithChildren<{ onReady: () => void }>) {
  const { ready: authReady } = useAuth();
  const { ready: progressReady } = useProgress();
  const [minimumElapsed, setMinimumElapsed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMinimumElapsed(true), MIN_LOADING_SCREEN_MS);
    return () => clearTimeout(timer);
  }, []);

  if (!authReady || !progressReady || !minimumElapsed) {
    return <AppLoadingScreen onReady={onReady} />;
  }

  return <>{children}</>;
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });
  const hideSplash = useCallback(() => {
    SplashScreen.hideAsync().catch(() => undefined);
  }, []);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      hideSplash();
    }
  }, [fontsLoaded, fontError, hideSplash]);

  if (!fontsLoaded && !fontError) {
    return <AppLoadingScreen onReady={hideSplash} />;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider value={navigationTheme}>
        <AuthProvider>
          <ProgressProvider>
            <StatusBar style="light" />
            <BootstrapGate onReady={hideSplash}>
              <Stack
                screenOptions={{
                  headerShown: false,
                  contentStyle: { backgroundColor: Colors.bg },
                  animation: 'slide_from_right',
                }}>
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="asset/[id]" />
                <Stack.Screen name="bubbles" />
                <Stack.Screen name="promotions" />
                <Stack.Screen name="course/[slug]" />
                <Stack.Screen name="lesson/[course]/[lesson]" />
                <Stack.Screen name="ecosystem" />
                <Stack.Screen name="login" options={{ animation: 'slide_from_bottom' }} />
                <Stack.Screen name="register" options={{ animation: 'slide_from_bottom' }} />
              </Stack>
            </BootstrapGate>
          </ProgressProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
