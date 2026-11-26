import { useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import mobileAds, { AdsConsent, BannerAd, BannerAdSize, TestIds } from "react-native-google-mobile-ads";
import { config } from "@/config";
import { fonts, space, useTheme } from "@/theme";
import { usePremium } from "@/services/premium";

/**
 * Native banner (iOS/Android). Web gets AdBanner.web.tsx instead, so this
 * file can import the native ads module at the top level.
 */

let initStarted = false;

export async function initAds(): Promise<void> {
  if (Platform.OS === "web" || initStarted) return;
  initStarted = true;
  try {
    // Google UMP: shows the consent form only where required (EEA/UK etc.).
    await AdsConsent.gatherConsent().catch(() => null);
  } catch {
    // Consent failures must never block the app; ads may still be non-personalised.
  }
  try {
    await mobileAds().initialize();
  } catch (e) {
    if (__DEV__) console.warn("[ads] init failed", e);
  }
}

const unitId = (() => {
  const id = Platform.OS === "ios" ? config.admob.iosBanner : config.admob.androidBanner;
  return __DEV__ || !id ? TestIds.ADAPTIVE_BANNER : id;
})();

const size = BannerAdSize.LARGE_ANCHORED_ADAPTIVE_BANNER ?? BannerAdSize.ANCHORED_ADAPTIVE_BANNER;

export function AdBanner() {
  const { c } = useTheme();
  const { isPremium } = usePremium();
  const [failed, setFailed] = useState(false);

  if (Platform.OS === "web" || isPremium || failed) return null;

  return (
    <View style={styles.wrap}>
      <Text style={[styles.caption, { color: c.muted }]}>إعلان</Text>
      <BannerAd unitId={unitId} size={size} onAdFailedToLoad={() => setFailed(true)} />
    </View>
  );
}

export default AdBanner;

const styles = StyleSheet.create({
  wrap: { alignItems: "center", justifyContent: "center", minHeight: 60, paddingVertical: space.xs },
  caption: { fontFamily: fonts.body, fontSize: 10, marginBottom: 2, textAlign: "center" },
});
