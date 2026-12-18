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
import { OfferCalculationsProvider } from '@/calculators/OfferCalculationsProvider';
import { CompareProvider } from '@/compare/CompareProvider';
import { ComparisonsProvider } from '@/comparisons/ComparisonsProvider';
import { GlossaryProvider } from '@/glossary/GlossaryProvider';
import { SavedProvider } from '@/saved/SavedProvider';
import { restoreAppearance, useThemeVersion } from '@/appearance/appearance';
import { Intro } from '@/intro/Intro';
import { IntroProvider, useIntro } from '@/intro/IntroProvider';
import { restoreLanguage, useTexts } from '@/i18n/language';
import { getScheme, colors, fonts } from '@/theme';

export { ErrorScreen as ErrorBoundary } from '@/components/ErrorScreen';

export const unstable_settings = { anchor: '(tabs)' };

SplashScreen.preventAutoHideAsync();

function AppStatusBar() {
  const { active } = useIntro();
  return <StatusBar style={active || getScheme() === 'dark' ? 'light' : 'dark'} />;
}

export default function RootLayout() {
  const t = useTexts();
  const [fontsLoaded, fontError] = useFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
  });
  const [cacheReady, setCacheReady] = useState(false);
  const [languageReady, setLanguageReady] = useState(false);
  const [introReady, setIntroReady] = useState(false);
  const handleCacheReady = useCallback(() => setCacheReady(true), []);
  const themeVersion = useThemeVersion();
  const handleIntroReady = useCallback(() => setIntroReady(true), []);
  const fontsReady = fontsLoaded || fontError !== null;

  useEffect(() => {
    Promise.all([restoreLanguage(), restoreAppearance()]).finally(() => setLanguageReady(true));
  }, []);

  useEffect(() => {
    if (fontsReady && cacheReady && languageReady && introReady) {
      SplashScreen.hideAsync();
    }
  }, [fontsReady, cacheReady, languageReady, introReady]);

  if (!fontsReady || !languageReady) {
    return null;
  }

  return (
    <ApiProvider onReady={handleCacheReady}>
      <IntroProvider>
        <AppStatusBar />
        <Intro onReady={handleIntroReady}>
          <CompareProvider>
            <SavedProvider>
              <ComparisonsProvider>
                <OfferCalculationsProvider>
                  <GlossaryProvider>
                    <Stack
                      key={themeVersion}
                      screenOptions={{
                        headerTintColor: colors.navy,
                        headerTitleStyle: { fontFamily: fonts.semiBold, fontSize: 17, color: colors.text },
                        headerStyle: { backgroundColor: colors.surface },
                        headerShadowVisible: false,
                        headerBackButtonDisplayMode: 'minimal',
                        contentStyle: { backgroundColor: colors.surface },
                      }}>
                      <Stack.Screen name="(tabs)" options={{ headerShown: false, title: t.home }} />
                      <Stack.Screen name="loan/[id]" options={{ title: t.loanOffer, headerShown: false }} />
                      <Stack.Screen
                        name="deposit/[id]"
                        options={{ title: t.depositOffer, headerShown: false }}
                      />
                      <Stack.Screen name="budget" options={{ title: t.myBudget }} />
                      <Stack.Screen name="calculator" options={{ title: t.calculator }} />
                      <Stack.Screen name="offer-analysis" options={{ title: t.offerAnalysis }} />
                      <Stack.Screen name="exchange-rates" options={{ title: t.exchangeRates }} />
                      <Stack.Screen name="economic-indicators" options={{ title: t.economicIndicators }} />
                      <Stack.Screen name="map" options={{ title: t.map }} />
                      <Stack.Screen name="saved-offers" options={{ title: t.savedOffers }} />
                      <Stack.Screen name="saved-comparisons" options={{ title: t.savedComparisons }} />
                      <Stack.Screen name="saved-comparison/[id]" options={{ title: t.savedComparisons }} />
                      <Stack.Screen name="education" options={{ title: t.education }} />
                      <Stack.Screen name="faq" options={{ title: t.helpTitle }} />
                      <Stack.Screen name="terms" options={{ title: t.termsTitle }} />
                    </Stack>
                  </GlossaryProvider>
                </OfferCalculationsProvider>
              </ComparisonsProvider>
            </SavedProvider>
          </CompareProvider>
        </Intro>
      </IntroProvider>
    </ApiProvider>
  );
}
