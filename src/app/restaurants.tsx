import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { config } from "@/config";
import { MODES } from "@/data/modes";
import { getDb } from "@/services/firebase";
import { fonts, radius, space, useTheme } from "@/theme";

type PlanId = "basic" | "featured" | "exclusive";

const PLANS: { id: PlanId; name: string; price: string; desc: string; icon: string }[] = [
  { id: "basic", name: "أساسي", price: "١٩٩", desc: "يظهر في نتائج نوع أكلك بمدينتك", icon: "🍽️" },
  { id: "featured", name: "مميز", price: "٣٩٩", desc: "أولوية في الظهور + شعار وصور", icon: "⭐" },
  { id: "exclusive", name: "حصري", price: "٧٩٩", desc: "الوحيد في فئته بمدينتك + إحصائيات شهرية", icon: "👑" },
];

/** Saudi mobile: 05xxxxxxxx, 9665xxxxxxxx, +9665xxxxxxxx, 009665xxxxxxxx (spaces/dashes ignored, Arabic digits accepted). */
function normalizePhone(raw: string): string | null {
  const s = raw
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[\s\-()]/g, "");
  const m = s.match(/^(?:\+?966|00966|0)(5\d{8})$/);
  return m ? `+966${m[1]}` : null;
}

export default function Restaurants() {
  const { c, shadow } = useTheme();
  const insets = useSafeAreaInsets();

  const [plan, setPlan] = useState<PlanId>("featured");
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [cuisine, setCuisine] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const close = () => (router.canGoBack() ? router.back() : router.replace("/"));
  const openSignup = () => Linking.openURL(config.restaurantsSignupUrl).catch(() => {});

  const submit = async () => {
    setError(null);
    if (!name.trim()) return setError("اكتب اسم المطعم");
    if (!city.trim()) return setError("اكتب المدينة");
    const ph = normalizePhone(phone);
    if (!ph) return setError("رقم الجوال لازم يكون سعودي ويبدأ بـ 05");
    if (!cuisine) return setError("اختر نوع الأكل");

    setSending(true);
    try {
      const db = await getDb();
      if (db) {
        await addDoc(collection(db, "leads"), {
          name: name.trim(),
          city: city.trim(),
          phone: ph,
          cuisine,
          plan,
          at: serverTimestamp(),
        });
        setDone(true);
      } else {
        // No backend configured: hand off to WhatsApp/web so the lead isn't lost.
        setDone(true);
        openSignup();
      }
    } catch {
      setError("ما قدرنا نرسل طلبك، جرّب مرة ثانية أو كلمنا واتساب");
    } finally {
      setSending(false);
    }
  };

  const inputProps = (value: string, onChangeText: (t: string) => void, placeholder: string): TextInputProps => ({
    value,
    onChangeText,
    placeholder,
    placeholderTextColor: c.muted,
    style: [styles.input, { backgroundColor: c.bg, borderColor: c.line, color: c.ink }],
  });

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.bg }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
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

        <Text style={[styles.kicker, { color: c.accent }]}>لأصحاب المطاعم</Text>
        <Text style={[styles.title, { color: c.ink }]}>خل مطعمك يطلع للشلة لحظة القرار</Text>
        <Text style={[styles.sub, { color: c.muted }]}>
          لما تختار الشلة نوع الأكل، نعرض مطعمك تحت النتيجة مباشرة مع زر الموقع والطلب.
        </Text>

        <View style={{ gap: space.md, marginTop: space.xl }}>
          {PLANS.map((p) => {
            const on = plan === p.id;
            return (
              <Pressable
                key={p.id}
                onPress={() => setPlan(p.id)}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                style={[
                  styles.card,
                  shadow,
                  { backgroundColor: c.surface, borderColor: on ? c.brand : "transparent", borderWidth: 2 },
                ]}
              >
                <View style={styles.planRow}>
                  <View style={[styles.iconCircle, { backgroundColor: c.bg2 }]}>
                    <Text style={styles.icon}>{p.icon}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.planName, { color: c.ink }]}>{p.name}</Text>
                    <Text style={[styles.planDesc, { color: c.muted }]}>{p.desc}</Text>
                  </View>
                  <View style={{ alignItems: "flex-end" }}>
                    <Text style={[styles.price, { color: on ? c.accent : c.ink }]}>{p.price}</Text>
                    <Text style={[styles.per, { color: c.muted }]}>ر.س/شهر</Text>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={[styles.card, shadow, { backgroundColor: c.surface, marginTop: space.xl }]}>
          {done ? (
            <View style={styles.success}>
              <Text style={styles.successEmoji}>🎉</Text>
              <Text style={[styles.formTitle, { color: c.ink, textAlign: "center" }]}>وصلنا طلبك!</Text>
              <Text style={[styles.sub, { color: c.muted, textAlign: "center" }]}>
                بنتواصل معك على جوالك خلال يوم عمل نرتب التفاصيل.
              </Text>
              <GradientButton title="تمام" onPress={close} from={c.brand2} to={c.brand} />
            </View>
          ) : (
            <>
              <Text style={[styles.formTitle, { color: c.ink }]}>سجّل مطعمك</Text>
              <TextInput {...inputProps(name, setName, "اسم المطعم")} autoCapitalize="words" />
              <TextInput {...inputProps(city, setCity, "المدينة")} />
              <TextInput
                {...inputProps(phone, setPhone, "رقم الجوال (يبدأ بـ 05)")}
                keyboardType="phone-pad"
                textContentType="telephoneNumber"
                autoComplete="tel"
              />
              <Text style={[styles.label, { color: c.muted }]}>نوع الأكل</Text>
              <View style={styles.chips}>
                {MODES.food.items.map((it) => {
                  const on = cuisine === it.name;
                  return (
                    <Pressable
                      key={it.name}
                      onPress={() => setCuisine(it.name)}
                      style={[
                        styles.chip,
                        { backgroundColor: on ? c.brand : c.bg, borderColor: on ? c.brand : c.line },
                      ]}
                    >
                      <Text style={[styles.chipTxt, { color: on ? c.brandInk : c.ink }]}>
                        {it.emoji} {it.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {!!error && <Text style={[styles.error, { color: c.no }]}>{error}</Text>}

              <GradientButton
                title={`أرسل الطلب · باقة ${PLANS.find((p) => p.id === plan)!.name}`}
                onPress={submit}
                loading={sending}
                from={c.brand2}
                to={c.brand}
              />
            </>
          )}
        </View>

        <Pressable
          onPress={openSignup}
          accessibilityRole="link"
          style={({ pressed }) => [styles.whatsapp, { borderColor: c.yes, opacity: pressed ? 0.7 : 1 }]}
        >
          <Text style={[styles.whatsappTxt, { color: c.yes }]}>💬 كلمنا واتساب</Text>
        </Pressable>

        <Text style={[styles.note, { color: c.muted }]}>الدفع يتم خارج التطبيق عبر فاتورة.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function GradientButton({
  title,
  onPress,
  loading,
  from,
  to,
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  from: string;
  to: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      accessibilityRole="button"
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1, marginTop: space.md })}
    >
      <LinearGradient colors={[from, to]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.gBtn}>
        {loading ? <ActivityIndicator color="#121212" /> : <Text style={styles.gBtnTxt}>{title}</Text>}
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: "row", justifyContent: "flex-end", marginBottom: space.md },
  closeBtn: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  closeTxt: { fontSize: 16, fontFamily: fonts.bold },
  kicker: { fontFamily: fonts.semibold, fontSize: 13 },
  title: { fontFamily: fonts.display, fontSize: 30, lineHeight: 44, marginTop: space.xs },
  sub: { fontFamily: fonts.body, fontSize: 14, lineHeight: 22, marginTop: space.sm },
  card: { borderRadius: radius.lg, padding: space.lg },
  planRow: { flexDirection: "row", alignItems: "center", gap: space.md },
  iconCircle: { width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center" },
  icon: { fontSize: 22 },
  planName: { fontFamily: fonts.bold, fontSize: 17 },
  planDesc: { fontFamily: fonts.body, fontSize: 13, marginTop: 2 },
  price: { fontFamily: fonts.display, fontSize: 24 },
  per: { fontFamily: fonts.body, fontSize: 11 },
  formTitle: { fontFamily: fonts.displayBold, fontSize: 22, marginBottom: space.md },
  input: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    fontFamily: fonts.body,
    fontSize: 15,
    marginBottom: space.md,
  },
  label: { fontFamily: fonts.semibold, fontSize: 13, marginBottom: space.sm },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  chip: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: 6 },
  chipTxt: { fontFamily: fonts.medium, fontSize: 13 },
  error: { fontFamily: fonts.semibold, fontSize: 13, marginTop: space.md },
  gBtn: { borderRadius: radius.lg, minHeight: 54, alignItems: "center", justifyContent: "center", paddingHorizontal: space.lg },
  gBtnTxt: { fontFamily: fonts.bold, fontSize: 16, color: "#121212" },
  success: { alignItems: "stretch", gap: space.xs },
  successEmoji: { fontSize: 44, textAlign: "center" },
  whatsapp: {
    borderWidth: 1.5,
    borderRadius: radius.lg,
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    marginTop: space.lg,
  },
  whatsappTxt: { fontFamily: fonts.bold, fontSize: 15 },
  note: { fontFamily: fonts.body, fontSize: 12, textAlign: "center", marginTop: space.md },
});
