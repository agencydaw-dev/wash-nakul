/**
 * Every account key the app needs, in one place. All are public client keys
 * (safe to ship in the app). Leave a value empty and that feature turns itself off.
 * Set them as EXPO_PUBLIC_* env vars (in .env or EAS secrets) rather than editing here.
 */
const env = (k: string) => (process.env[k] ?? "").trim();

export const config = {
  firebase: {
    apiKey: env("EXPO_PUBLIC_FIREBASE_API_KEY"),
    authDomain: env("EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN"),
    projectId: env("EXPO_PUBLIC_FIREBASE_PROJECT_ID"),
    appId: env("EXPO_PUBLIC_FIREBASE_APP_ID"),
  },
  /** AdMob ad unit ids. Empty in development → Google's test units are used. */
  admob: {
    iosBanner: env("EXPO_PUBLIC_ADMOB_IOS_BANNER"),
    androidBanner: env("EXPO_PUBLIC_ADMOB_ANDROID_BANNER"),
  },
  revenuecat: {
    iosKey: env("EXPO_PUBLIC_RC_IOS_KEY"),
    androidKey: env("EXPO_PUBLIC_RC_ANDROID_KEY"),
    entitlement: "premium",
  },
  /** Where restaurants go to subscribe (a web page or WhatsApp link). Payment happens outside the app. */
  restaurantsSignupUrl: env("EXPO_PUBLIC_RESTAURANTS_URL") || "https://wa.me/",
  privacyUrl: env("EXPO_PUBLIC_PRIVACY_URL"),
};

export const hasFirebase = () => !!(config.firebase.apiKey && config.firebase.projectId);
