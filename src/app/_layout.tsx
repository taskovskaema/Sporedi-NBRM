import { Montserrat_400Regular } from '@expo-google-fonts/montserrat/400Regular';
import { Montserrat_500Medium } from '@expo-google-fonts/montserrat/500Medium';
import { Montserrat_600SemiBold } from '@expo-google-fonts/montserrat/600SemiBold';
import { Montserrat_700Bold } from '@expo-google-fonts/montserrat/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';

import { ApiProvider } from '@/api/ApiProvider';
import { CompareProvider } from '@/compare/CompareProvider';
import { GlossaryProvider } from '@/glossary/GlossaryProvider';
import { colors, fonts } from '@/theme';

export { ErrorScreen as ErrorBoundary } from '@/components/ErrorScreen';

export const unstable_settings = { anchor: '(tabs)' };

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
  });
  const [cacheReady, setCacheReady] = useState(false);
  const handleCacheReady = useCallback(() => setCacheReady(true), []);
  const fontsReady = fontsLoaded || fontError !== null;

  useEffect(() => {
    if (fontsReady && cacheReady) {
      SplashScreen.hideAsync();
    }
  }, [fontsReady, cacheReady]);

  if (!fontsReady) {
    return null;
  }

  return (
    <ApiProvider onReady={handleCacheReady}>
      <StatusBar style="dark" />
      <CompareProvider>
        <GlossaryProvider>
          <Stack
            screenOptions={{
              headerTintColor: colors.navy,
              headerTitleStyle: { fontFamily: fonts.semiBold, fontSize: 17, color: colors.text },
              headerStyle: { backgroundColor: colors.white },
              headerShadowVisible: false,
              headerBackButtonDisplayMode: 'minimal',
              contentStyle: { backgroundColor: colors.white },
            }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Почетна' }} />
            <Stack.Screen name="loan/[id]" options={{ title: 'Понуда за кредит' }} />
            <Stack.Screen name="deposit/[id]" options={{ title: 'Понуда за депозит' }} />
            <Stack.Screen name="loan-calculator" options={{ title: 'Кредитен калкулатор' }} />
            <Stack.Screen name="savings-calculator" options={{ title: 'Штедење' }} />
            <Stack.Screen name="offer-analysis" options={{ title: 'Анализа на понуда' }} />
            <Stack.Screen name="reverse-search" options={{ title: 'Обратно пребарување' }} />
            <Stack.Screen name="exchange-rates" options={{ title: 'Курсна листа' }} />
            <Stack.Screen name="map" options={{ title: 'Мапа' }} />
            <Stack.Screen name="education" options={{ title: 'Финансиска едукација' }} />
          </Stack>
        </GlossaryProvider>
      </CompareProvider>
    </ApiProvider>
  );
}
