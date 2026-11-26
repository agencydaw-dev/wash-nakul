import { useEffect } from "react";
import { I18nManager, Platform, View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { useFonts } from "expo-font";
import { BalooBhaijaan2_700Bold } from "@expo-google-fonts/baloo-bhaijaan-2/700Bold";
import { BalooBhaijaan2_800ExtraBold } from "@expo-google-fonts/baloo-bhaijaan-2/800ExtraBold";
import { IBMPlexSansArabic_400Regular } from "@expo-google-fonts/ibm-plex-sans-arabic/400Regular";
import { IBMPlexSansArabic_500Medium } from "@expo-google-fonts/ibm-plex-sans-arabic/500Medium";
import { IBMPlexSansArabic_600SemiBold } from "@expo-google-fonts/ibm-plex-sans-arabic/600SemiBold";
import { IBMPlexSansArabic_700Bold } from "@expo-google-fonts/ibm-plex-sans-arabic/700Bold";
import { useTheme } from "@/theme";
import { initPremium } from "@/services/premium";
import { initAds } from "@/components/AdBanner";

SplashScreen.preventAutoHideAsync();

// Native builds are forced RTL by the expo-localization plugin (app.json); this covers dev clients too.
if (Platform.OS !== "web" && !I18nManager.isRTL) {
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(true);
}

export default function RootLayout() {
  const { c, dark } = useTheme();
  const [loaded, error] = useFonts({
    Display: BalooBhaijaan2_800ExtraBold,
    DisplayBold: BalooBhaijaan2_700Bold,
    Body: IBMPlexSansArabic_400Regular,
    BodyMedium: IBMPlexSansArabic_500Medium,
    BodySemiBold: IBMPlexSansArabic_600SemiBold,
    BodyBold: IBMPlexSansArabic_700Bold,
  });

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  useEffect(() => {
    initPremium();
    initAds();
  }, []);

  if (!loaded && !error) return null;

  return (
    // dir="rtl" only matters on web; native direction comes from I18nManager.
    <View style={{ flex: 1, backgroundColor: c.bg }} {...(Platform.OS === "web" ? { dir: "rtl" } : {})}>
      <StatusBar style={dark ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: c.bg },
          animation: "slide_from_left",
        }}
      >
        <Stack.Screen name="paywall" options={{ presentation: "modal", animation: "slide_from_bottom" }} />
        <Stack.Screen name="restaurants" options={{ presentation: "modal", animation: "slide_from_bottom" }} />
      </Stack>
    </View>
  );
}
