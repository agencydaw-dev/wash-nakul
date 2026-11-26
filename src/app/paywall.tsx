import { useState } from "react";
import { ActivityIndicator, Alert, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { config } from "@/config";
import { usePremium, type PurchasesPackage } from "@/services/premium";
import { fonts, radius, space, useTheme } from "@/theme";

const EULA = "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/";

const BENEFITS: { icon: string; title: string; sub: string }[] = [
  { icon: "🚫", title: "بدون إعلانات", sub: "تجربة نظيفة من أول ضغطة" },
  { icon: "🍰", title: "أقسام الحلى والفطور", sub: "وش نتحلى؟ ووش نفطر؟ مفتوحة لك" },
  { icon: "💛", title: "تدعمنا نطوّر التطبيق", sub: "مزايا جديدة توصلك أول بأول" },
];

const PERIOD: Record<string, string> = {
  ANNUAL: "سنوياً",
  MONTHLY: "شهرياً",
  SIX_MONTH: "كل ٦ شهور",
  THREE_MONTH: "كل ٣ شهور",
  TWO_MONTH: "كل شهرين",
  WEEKLY: "أسبوعياً",
  LIFETIME: "مرة وحدة للأبد",
};

const TITLE: Record<string, string> = {
  ANNUAL: "سنوي",
  MONTHLY: "شهري",
  SIX_MONTH: "٦ شهور",
  THREE_MONTH: "٣ شهور",
  TWO_MONTH: "شهرين",
  WEEKLY: "أسبوعي",
  LIFETIME: "مدى الحياة",
};

const showError = (msg: string) => {
  if (Platform.OS === "web") globalThis.alert?.(msg);
  else Alert.alert("تنبيه", msg);
};

export default function Paywall() {
  const { c, shadow } = useTheme();
  const insets = useSafeAreaInsets();
  const { isPremium, loading, packages, purchase, restore } = usePremium();
  const [busy, setBusy] = useState<string | null>(null);

  const close = () => (router.canGoBack() ? router.back() : router.replace("/"));

  const buy = async (pkg: PurchasesPackage) => {
    setBusy(pkg.identifier);
    try {
      const ok = await purchase(pkg);
      if (ok) close();
    } catch (e) {
      showError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const doRestore = async () => {
    setBusy("restore");
    try {
      const ok = await restore();
      if (ok) close();
      else showError("ما لقينا اشتراك سابق على حسابك");
    } catch (e) {
      showError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const hasPackages = packages.length > 0;
  const anyBusy = !!busy || loading;

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + space.md,
          paddingBottom: insets.bottom + space.xxl,
          paddingHorizontal: space.xl,
        }}
      >
        <View style={styles.topRow}>
          <Pressable
            onPress={close}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="إغلاق"
            style={[styles.closeBtn, { backgroundColor: c.surface }, shadow]}
          >
            <Text style={[styles.closeTxt, { color: c.ink }]}>✕</Text>
          </Pressable>
        </View>

        <LinearGradient colors={[c.brand2, c.brand]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
          <Text style={styles.heroEmoji}>⭐</Text>
          <Text style={styles.heroTitle}>النسخة المميزة</Text>
          <Text style={styles.heroSub}>قرار الأكل أسرع، وبدون أي إزعاج</Text>
        </LinearGradient>

        {isPremium && (
          <View style={[styles.card, shadow, { backgroundColor: c.yesBg }]}>
            <Text style={[styles.benefitTitle, { color: c.yes }]}>✓ أنت مشترك في النسخة المميزة، شكراً لك!</Text>
          </View>
        )}

        <View style={[styles.card, shadow, { backgroundColor: c.surface }]}>
          {BENEFITS.map((b) => (
            <View key={b.title} style={styles.benefit}>
              <View style={[styles.iconCircle, { backgroundColor: c.bg2 }]}>
                <Text style={styles.icon}>{b.icon}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.benefitTitle, { color: c.ink }]}>{b.title}</Text>
                <Text style={[styles.benefitSub, { color: c.muted }]}>{b.sub}</Text>
              </View>
            </View>
          ))}
        </View>

        {!isPremium && (
          <View style={{ gap: space.md, marginTop: space.lg }}>
            {hasPackages ? (
              packages.map((p) => {
                const best = p.packageType === "ANNUAL";
                const label = TITLE[p.packageType] ?? p.product.title;
                const period = PERIOD[p.packageType] ?? "";
                const content = (
                  <View style={styles.pkgInner}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.pkgTitle, { color: best ? c.brandInk : c.ink }]}>{label}</Text>
                      {!!period && (
                        <Text style={[styles.pkgPeriod, { color: best ? "rgba(18,18,18,0.7)" : c.muted }]}>
                          {period}
                        </Text>
                      )}
                    </View>
                    {best && (
                      <View style={styles.badge}>
                        <Text style={[styles.badgeTxt, { color: c.accentInk }]}>الأوفر</Text>
                      </View>
                    )}
                    {busy === p.identifier ? (
                      <ActivityIndicator color={best ? c.brandInk : c.accent} />
                    ) : (
                      <Text style={[styles.pkgPrice, { color: best ? c.brandInk : c.ink }]}>{p.product.priceString}</Text>
                    )}
                  </View>
                );
                return (
                  <Pressable
                    key={p.identifier}
                    disabled={anyBusy}
                    onPress={() => buy(p)}
                    accessibilityRole="button"
                    style={({ pressed }) => [{ opacity: pressed ? 0.85 : anyBusy && busy !== p.identifier ? 0.6 : 1 }]}
                  >
                    {best ? (
                      <LinearGradient colors={[c.brand2, c.brand]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.pkg, shadow]}>
                        {content}
                      </LinearGradient>
                    ) : (
                      <View style={[styles.pkg, shadow, { backgroundColor: c.surface, borderColor: c.line, borderWidth: 1 }]}>
                        {content}
                      </View>
                    )}
                  </Pressable>
                );
              })
            ) : (
              <>
                <View style={[styles.pkg, styles.disabled, { backgroundColor: c.bg2 }]}>
                  {loading ? (
                    <ActivityIndicator color={c.muted} />
                  ) : (
                    <Text style={[styles.disabledTxt, { color: c.muted }]}>غير متاح الحين</Text>
                  )}
                </View>
                <Text style={[styles.note, { color: c.muted }]}>
                  الاشتراك يشتغل من نسخة التطبيق على الآيفون أو الأندرويد بعد ربط المتجر.
                </Text>
              </>
            )}

            <Pressable onPress={doRestore} disabled={anyBusy || !hasPackages} hitSlop={8} style={styles.restore}>
              {busy === "restore" ? (
                <ActivityIndicator color={c.muted} />
              ) : (
                <Text style={[styles.restoreTxt, { color: hasPackages ? c.ink : c.muted }]}>استرجاع المشتريات</Text>
              )}
            </Pressable>
          </View>
        )}

        <Text style={[styles.legal, { color: c.muted }]}>
          الاشتراك يتجدد تلقائياً ويُخصم من حسابك في المتجر، وتقدر تلغيه أي وقت من إعدادات حسابك قبل نهاية المدة بـ٢٤ ساعة.
        </Text>
        <View style={styles.links}>
          {!!config.privacyUrl && (
            <Text style={[styles.link, { color: c.muted }]} onPress={() => Linking.openURL(config.privacyUrl).catch(() => {})}>
              سياسة الخصوصية
            </Text>
          )}
          <Text style={[styles.link, { color: c.muted }]} onPress={() => Linking.openURL(EULA).catch(() => {})}>
            شروط الاستخدام
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: "row", justifyContent: "flex-end", marginBottom: space.md },
  closeBtn: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  closeTxt: { fontSize: 16, fontFamily: fonts.bold },
  hero: { borderRadius: radius.lg, paddingVertical: space.xxl, paddingHorizontal: space.xl, alignItems: "center" },
  heroEmoji: { fontSize: 40, marginBottom: space.xs },
  heroTitle: { fontFamily: fonts.display, fontSize: 34, color: "#121212", textAlign: "center" },
  heroSub: { fontFamily: fonts.medium, fontSize: 15, color: "rgba(18,18,18,0.75)", textAlign: "center", marginTop: space.xs },
  card: { borderRadius: radius.lg, padding: space.lg, marginTop: space.lg, gap: space.md },
  benefit: { flexDirection: "row", alignItems: "center", gap: space.md },
  iconCircle: { width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center" },
  icon: { fontSize: 22 },
  benefitTitle: { fontFamily: fonts.bold, fontSize: 16 },
  benefitSub: { fontFamily: fonts.body, fontSize: 13, marginTop: 2 },
  pkg: { borderRadius: radius.lg, paddingVertical: space.lg, paddingHorizontal: space.lg, minHeight: 68, justifyContent: "center" },
  pkgInner: { flexDirection: "row", alignItems: "center", gap: space.md },
  pkgTitle: { fontFamily: fonts.bold, fontSize: 17 },
  pkgPeriod: { fontFamily: fonts.body, fontSize: 13, marginTop: 2 },
  pkgPrice: { fontFamily: fonts.displayBold, fontSize: 18 },
  badge: { backgroundColor: "#E8432F", borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: 2 },
  badgeTxt: { fontFamily: fonts.bold, fontSize: 12 },
  disabled: { alignItems: "center" },
  disabledTxt: { fontFamily: fonts.bold, fontSize: 16 },
  note: { fontFamily: fonts.body, fontSize: 13, textAlign: "center" },
  restore: { alignSelf: "center", paddingVertical: space.sm, minHeight: 36, justifyContent: "center" },
  restoreTxt: { fontFamily: fonts.semibold, fontSize: 14, textDecorationLine: "underline" },
  legal: { fontFamily: fonts.body, fontSize: 11, textAlign: "center", marginTop: space.xl, lineHeight: 18 },
  links: { flexDirection: "row", justifyContent: "center", gap: space.lg, marginTop: space.sm },
  link: { fontFamily: fonts.medium, fontSize: 12, textDecorationLine: "underline" },
});
