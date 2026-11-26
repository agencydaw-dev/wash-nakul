import { memo } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import { MODES, type Item, type ModeId } from "@/data/modes";
import type { Pick, Picks } from "@/logic/score";
import { fonts, radius, space, useTheme } from "@/theme";
import { Txt } from "@/components/ui";

const tick = () => {
  if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
};

const Tile = memo(function Tile({ item, pick, onTap }: { item: Item; pick?: Pick; onTap: (name: string) => void }) {
  const { c, shadow } = useTheme();
  const like = pick === "like";
  const veto = pick === "veto";
  return (
    <Pressable
      onPress={() => {
        tick();
        onTap(item.name);
      }}
      accessibilityRole="button"
      accessibilityLabel={`${item.name}${like ? "، أبيه" : veto ? "، لا" : ""}`}
      style={({ pressed }) => [
        shadow,
        {
          flex: 1,
          backgroundColor: c.surface,
          borderRadius: 18,
          borderWidth: 2,
          borderColor: like ? c.yes : veto ? c.no : c.surface,
          paddingVertical: space.md,
          paddingHorizontal: 6,
          alignItems: "center",
          gap: 6,
          transform: [{ scale: pressed ? 0.96 : 1 }],
        },
      ]}
    >
      <View
        style={{
          width: 50,
          height: 50,
          borderRadius: 25,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: like ? c.yesBg : veto ? c.noBg : c.bg2,
        }}
      >
        <Text style={{ fontSize: 26, opacity: veto ? 0.35 : 1 }}>{item.emoji}</Text>
      </View>
      <Text
        numberOfLines={1}
        style={{
          fontFamily: fonts.semibold,
          fontSize: 13,
          lineHeight: 20,
          color: veto ? c.muted : c.ink,
          textDecorationLine: veto ? "line-through" : "none",
        }}
      >
        {item.name}
      </Text>
      {pick && (
        <View
          style={{
            position: "absolute",
            top: 6,
            end: 6,
            width: 22,
            height: 22,
            borderRadius: 11,
            backgroundColor: like ? c.yes : c.no,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ color: "#fff", fontFamily: fonts.bold, fontSize: 12, lineHeight: 16 }}>{like ? "✓" : "✕"}</Text>
        </View>
      )}
    </Pressable>
  );
});

/** 3-per-row grid of a mode's items. Tap cycles none → like → veto → none. */
export function Tiles({ mode, picks, onTap }: { mode: ModeId; picks: Picks; onTap: (itemName: string) => void }) {
  const items = MODES[mode].items;
  const rows: Item[][] = [];
  for (let i = 0; i < items.length; i += 3) rows.push(items.slice(i, i + 3));
  return (
    <View style={{ gap: 10 }}>
      {rows.map((row, r) => (
        <View key={r} style={{ flexDirection: "row", gap: 10 }}>
          {row.map((it) => (
            <Tile key={it.name} item={it} pick={picks[it.name]} onTap={onTap} />
          ))}
          {Array.from({ length: 3 - row.length }, (_, k) => (
            <View key={`pad${k}`} style={{ flex: 1 }} />
          ))}
        </View>
      ))}
    </View>
  );
}

export function Legend({ picks }: { picks: Picks }) {
  const { c } = useTheme();
  const vals = Object.values(picks);
  const likes = vals.filter((v) => v === "like").length;
  const vetoes = vals.length - likes;
  const chip = (color: string, bg: string, mark: string, text: string) => (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: bg, borderRadius: radius.pill, paddingVertical: 4, paddingHorizontal: 10 }}>
      <Text style={{ color, fontFamily: fonts.bold, fontSize: 12 }}>{mark}</Text>
      <Text style={{ color, fontFamily: fonts.semibold, fontSize: 12 }}>{text}</Text>
    </View>
  );
  return (
    <View style={{ gap: space.sm }}>
      <View style={{ flexDirection: "row", gap: space.sm, flexWrap: "wrap" }}>
        {chip(c.yes, c.yesBg, "✓", `أبيه ${likes}`)}
        {chip(c.no, c.noBg, "✕", `لا ${vetoes}`)}
      </View>
      <Txt variant="small">ضغطة = أبيه، ضغطتين = لا (فيتو)، الثالثة تلغي.</Txt>
    </View>
  );
}
