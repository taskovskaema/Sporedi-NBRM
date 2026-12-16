import type { ConfigContext, ExpoConfig } from 'expo/config';

const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: config.name ?? 'НБРСМ Споредба',
  slug: config.slug ?? 'sporedi-nbrm',
  plugins: [
    ...(config.plugins ?? []),
    ['react-native-maps', { androidGoogleMapsApiKey: googleMapsApiKey }],
  ],
  extra: { ...config.extra, hasGoogleMaps: Boolean(googleMapsApiKey) },
});
