import { useEffect, useState } from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import type { ModeId } from "@/data/modes";
import { getSponsored, type Sponsored } from "@/services/sponsored";
import { fonts, radius, space, useTheme } from "@/theme";

const open = (url?: string) => {
  if (url) Linking.openURL(url).catch(() => {});
};

export function SponsoredCard({ mode, winner }: { mode: ModeId; winner: string }) {
  const { c, shadow } = useTheme();
  const key = `${mode}:${winner}`;
  const [res, setRes] = useState<{ key: string; items: Sponsored[] }>({ key: "", items: [] });
  const items = res.key === key ? res.items : [];

  useEffect(() => {
    let alive = true;
    getSponsored(winner, mode).then((r) => {
      if (alive) setRes({ key: `${mode}:${winner}`, items: r });
    });
    return () => {
      alive = false;
    };
  }, [winner, mode]);

  if (!items.length) return null;

  return (
    <View style={[styles.card, shadow, { backgroundColor: c.surface }]}>
      <Text style={[styles.title, { color: c.ink }]}>تبون {winner}؟ جربوا</Text>

      {items.map((s, i) => (
        <View key={s.id} style={[styles.item, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line }]}>
          <View style={styles.head}>
            <View style={[styles.pill, { backgroundColor: c.bg2 }]}>
              <Text style={[styles.pillTxt, { color: c.muted }]}>مُموَّل</Text>
            </View>
            <Text style={[styles.name, { color: c.ink }]} numberOfLines={1}>
              {s.name}
            </Text>
          </View>
          {!!s.line && <Text style={[styles.line, { color: c.ink }]}>{s.line}</Text>}
          {!!s.city && <Text style={[styles.city, { color: c.muted }]}>📍 {s.city}</Text>}
          <View style={styles.actions}>
            {!!s.mapsUrl && (
              <Pressable
                onPress={() => open(s.mapsUrl)}
                style={({ pressed }) => [styles.btn, { borderColor: c.line, opacity: pressed ? 0.7 : 1 }]}
                accessibilityRole="link"
              >
                <Text style={[styles.btnTxt, { color: c.ink }]}>الموقع</Text>
              </Pressable>
            )}
            {!!s.orderUrl && (
              <Pressable
                onPress={() => open(s.orderUrl)}
                style={({ pressed }) => [styles.btn, { backgroundColor: c.brand, borderColor: c.brand, opacity: pressed ? 0.8 : 1 }]}
                accessibilityRole="link"
              >
                <Text style={[styles.btnTxt, { color: c.brandInk }]}>اطلب</Text>
              </Pressable>
            )}
          </View>
        </View>
      ))}

      <Pressable onPress={() => router.push("/restaurants")} hitSlop={8} style={styles.ownerLink}>
        <Text style={[styles.ownerTxt, { color: c.muted }]}>عندك مطعم؟ أضفه هنا</Text>
      </Pressable>
    </View>
  );
}

export default SponsoredCard;

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, padding: space.lg, marginVertical: space.md },
  title: { fontFamily: fonts.displayBold, fontSize: 20, marginBottom: space.sm },
  item: { paddingVertical: space.md, gap: 4 },
  head: { flexDirection: "row", alignItems: "center", gap: space.sm },
  pill: { borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: 2 },
  pillTxt: { fontFamily: fonts.semibold, fontSize: 11 },
  name: { fontFamily: fonts.bold, fontSize: 16, flexShrink: 1 },
  line: { fontFamily: fonts.body, fontSize: 14 },
  city: { fontFamily: fonts.body, fontSize: 12 },
  actions: { flexDirection: "row", gap: space.sm, marginTop: space.sm },
  btn: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: space.lg, paddingVertical: space.sm },
  btnTxt: { fontFamily: fonts.semibold, fontSize: 14 },
  ownerLink: { alignSelf: "flex-start", marginTop: space.xs },
  ownerTxt: { fontFamily: fonts.medium, fontSize: 12, textDecorationLine: "underline" },
});
