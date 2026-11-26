import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, Platform, Text, View, useWindowDimensions } from "react-native";
import Svg, { Circle, G, Path, Polygon, Text as SvgText } from "react-native-svg";
import * as Haptics from "expo-haptics";
import type { Item } from "@/data/modes";
import { fonts, radius, space, useTheme } from "@/theme";
import { Button, Txt } from "@/components/ui";

export type Spin = { pick: number; j: number; n: number };

/** Point on a circle, angle in degrees clockwise from 12 o'clock. */
const pt = (cx: number, cy: number, r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.sin(a), cy - r * Math.cos(a)] as const;
};

const short = (s: string, max: number) => (s.length > max ? s.slice(0, max - 1) + "…" : s);

export function Wheel({
  items,
  spin,
  onSpinRequest,
  label,
}: {
  items: Item[];
  spin?: Spin | null;
  onSpinRequest: () => void;
  label?: string;
}) {
  const { c } = useTheme();
  const { width } = useWindowDimensions();
  const S = Math.min(300, width - 88);
  const R = S / 2;
  const n = items.length;
  const seg = n ? 360 / n : 360;

  const rot = useRef(new Animated.Value(0)).current;
  const cur = useRef(0);
  const [spinning, setSpinning] = useState(false);
  const [landed, setLanded] = useState<Item | null>(null);

  // ضوء yellow and charcoal, broken by the app's chili and orange; label colour follows the slice
  const palette = [c.brand, c.accent, "#2B2A27", c.accent2, c.plum];
  const inkAt = (i: number) => (colorAt(i) === c.brand ? c.brandInk : "#FFFFFF");
  const colorAt = (i: number) =>
    // avoid the last slice matching the first one at the wrap
    i === n - 1 && n > 1 && i % palette.length === 0 ? palette[2] : palette[i % palette.length];

  const slices = useMemo(() => {
    const fs = n <= 6 ? 14 : n <= 10 ? 12 : 10;
    return items.map((it, i) => {
      const a0 = i * seg;
      const a1 = a0 + seg;
      const [x0, y0] = pt(R, R, R, a0);
      const [x1, y1] = pt(R, R, R, a1);
      const d = `M${R},${R} L${x0},${y0} A${R},${R} 0 ${seg > 180 ? 1 : 0} 1 ${x1},${y1} Z`;
      const mid = a0 + seg / 2;
      const [lx, ly] = pt(R, R, R * 0.6, mid);
      // keep text upright: right half reads outward, left half is flipped
      const textRot = mid > 180 ? mid + 90 : mid - 90;
      return { it, i, d, lx, ly, textRot, fs };
    });
  }, [items, n, seg, R]);

  useEffect(() => {
    if (!spin || !n) return;
    const pick = ((spin.pick % n) + n) % n;
    const centre = (pick + 0.5) * seg + spin.j * seg * 0.6;
    // rotate clockwise so `centre` ends at 12 o'clock, plus 5 full turns
    const delta = (((-centre - cur.current) % 360) + 360) % 360;
    const target = cur.current + 360 * 5 + delta;
    cur.current = target;
    setLanded(null);
    setSpinning(true);
    Animated.timing(rot, {
      toValue: target,
      duration: 4200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== "web",
    }).start(({ finished }) => {
      setSpinning(false);
      if (!finished) return;
      setLanded(items[pick]);
      if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    });
    return () => rot.stopAnimation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spin?.n]);

  if (!n) return null;

  const rotate = rot.interpolate({ inputRange: [0, 360], outputRange: ["0deg", "360deg"] });
  const hub = S * 0.2;

  return (
    <View style={{ alignItems: "center", gap: space.md }}>
      {label ? (
        <Txt variant="h3" style={{ textAlign: "center" }}>
          {label}
        </Txt>
      ) : null}

      <View style={{ width: S, height: S + 14, paddingTop: 14 }}>
        <Animated.View style={{ width: S, height: S, transform: [{ rotate }] }}>
          <Svg width={S} height={S} viewBox={`0 0 ${S} ${S}`}>
            {n === 1 ? (
              <Circle cx={R} cy={R} r={R} fill={palette[0]} />
            ) : (
              slices.map((s) => <Path key={s.i} d={s.d} fill={colorAt(s.i)} stroke={c.surface} strokeWidth={2} />)
            )}
            {slices.map((s) => (
              <G key={`t${s.i}`} transform={`rotate(${n === 1 ? 0 : s.textRot} ${n === 1 ? R : s.lx} ${n === 1 ? R * 0.55 : s.ly})`}>
                <SvgText
                  x={n === 1 ? R : s.lx}
                  y={(n === 1 ? R * 0.55 : s.ly) + s.fs * 0.35}
                  fill={inkAt(s.i)}
                  fontSize={s.fs}
                  fontFamily={fonts.semibold}
                  textAnchor="middle"
                >
                  {`${s.it.emoji} ${short(s.it.name, n <= 8 ? 11 : 8)}`}
                </SvgText>
              </G>
            ))}
          </Svg>
        </Animated.View>

        {/* Hub */}
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 14 + R - hub / 2,
            left: R - hub / 2,
            width: hub,
            height: hub,
            borderRadius: hub / 2,
            backgroundColor: c.surface,
            alignItems: "center",
            justifyContent: "center",
            shadowColor: c.shadow,
            shadowOpacity: 0.2,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 3 },
            elevation: 4,
          }}
        >
          <Text style={{ fontFamily: fonts.display, fontSize: hub * 0.5, lineHeight: hub * 0.75, color: c.accent }}>؟</Text>
        </View>

        {/* Pointer */}
        <View pointerEvents="none" style={{ position: "absolute", top: 0, left: R - 14 }}>
          <Svg width={28} height={30} viewBox="0 0 28 30">
            <Polygon points="2,2 26,2 14,28" fill={c.ink} stroke={c.surface} strokeWidth={2} strokeLinejoin="round" />
          </Svg>
        </View>
      </View>

      <View style={{ minHeight: 44, justifyContent: "center" }}>
        {landed ? (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: space.sm,
              backgroundColor: c.bg2,
              borderRadius: radius.pill,
              paddingVertical: 6,
              paddingHorizontal: space.lg,
            }}
          >
            <Text style={{ fontSize: 22 }}>{landed.emoji}</Text>
            <Text style={{ fontFamily: fonts.display, fontSize: 22, lineHeight: 34, color: c.ink }}>{landed.name}</Text>
          </View>
        ) : (
          <Txt variant="muted">{spinning ? "يلف… ادعوا 🤞" : "الدولاب يحسمها لكم"}</Txt>
        )}
      </View>

      <Button title={spinning ? "يلف…" : "لف الدولاب 🎡"} variant="dark" onPress={onSpinRequest} disabled={spinning} small style={{ minWidth: 170 }} />
    </View>
  );
}
