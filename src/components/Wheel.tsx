import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, Platform, Text, View, useWindowDimensions } from "react-native";
import Svg, { Circle, G, Path, Text as SvgText } from "react-native-svg";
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

// The rim and dark slices stay charcoal in both themes so the wheel reads as one object.
const RIM = "#1A1917";
const CHARCOAL = "#2B2A26";
const CREAM = "#FFF4CC";

/** Up to this many options are listed as chips under the wheel before it spins. */
const CHIPS_MAX = 8;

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
  const { c, dark } = useTheme();
  const { width } = useWindowDimensions();
  const S = Math.min(320, width - 64);
  const C = S / 2; // centre
  const RIM_W = S * 0.045;
  const R = C - RIM_W; // slice radius
  const n = items.length;
  const seg = n ? 360 / n : 360;

  const rot = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(0)).current;
  const cur = useRef(0);
  const [spinning, setSpinning] = useState(false);
  const [landed, setLanded] = useState<number | null>(null);

  // Calm repeat of ضوء yellow, charcoal and cream, with chili as the occasional break.
  const fills = [c.brand, dark ? "#3A3833" : CHARCOAL, CREAM, c.accent];
  const fillAt = (i: number) => {
    let k = i % fills.length;
    if (i === n - 1 && n > 1 && k === 0) k = 2; // never two yellows side by side at the wrap
    return fills[k];
  };

  const slices = useMemo(
    () =>
      items.map((it, i) => {
        const a0 = i * seg;
        const a1 = a0 + seg;
        const [x0, y0] = pt(C, C, R, a0);
        const [x1, y1] = pt(C, C, R, a1);
        const d = `M${C},${C} L${x0},${y0} A${R},${R} 0 ${seg > 180 ? 1 : 0} 1 ${x1},${y1} Z`;
        const mid = a0 + seg / 2;
        return { it, i, d, mid };
      }),
    [items, seg, C, R],
  );

  useEffect(() => {
    if (!spin || !n) return;
    const pick = ((spin.pick % n) + n) % n;
    const centre = (pick + 0.5) * seg + spin.j * seg * 0.3; // stay clear of the slice edges
    // rotate clockwise so `centre` ends under the pointer at 12 o'clock, plus 6 full turns
    const delta = (((-centre - cur.current) % 360) + 360) % 360;
    const target = cur.current + 360 * 6 + delta;
    cur.current = target;
    setLanded(null);
    pop.setValue(0);
    setSpinning(true);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    Animated.timing(rot, {
      toValue: target,
      duration: 4800,
      easing: Easing.bezier(0.12, 0.8, 0.18, 1),
      useNativeDriver: Platform.OS !== "web",
    }).start(({ finished }) => {
      setSpinning(false);
      if (!finished) return;
      setLanded(pick);
      Animated.spring(pop, { toValue: 1, friction: 5, tension: 140, useNativeDriver: Platform.OS !== "web" }).start();
      if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    });
    return () => rot.stopAnimation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spin?.n]);

  if (!n) return null;

  const rotate = rot.interpolate({ inputRange: [0, 360], outputRange: ["0deg", "360deg"] });
  const hub = S * 0.2;
  // emoji only on the slices (text on a spinning wheel always ends up upside down somewhere)
  const emojiSize = Math.max(16, Math.min(n <= 4 ? 46 : 34, (2 * Math.PI * R * 0.72) / n - 12));
  const won = landed !== null ? items[landed] : null;

  return (
    <View style={{ alignItems: "center", gap: space.lg }}>
      {label ? (
        <Txt variant="h3" style={{ textAlign: "center" }}>
          {label}
        </Txt>
      ) : null}

      <View style={{ width: S, height: S + 18, paddingTop: 18 }}>
        {/* soft ground shadow */}
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 18,
            left: 0,
            width: S,
            height: S,
            borderRadius: C,
            shadowColor: "#000",
            shadowOpacity: 0.22,
            shadowRadius: 22,
            shadowOffset: { width: 0, height: 12 },
            elevation: 8,
            backgroundColor: RIM,
          }}
        />

        <Animated.View style={{ width: S, height: S, transform: [{ rotate }] }}>
          <Svg width={S} height={S} viewBox={`0 0 ${S} ${S}`}>
            <Circle cx={C} cy={C} r={C - 1} fill={RIM} stroke="#FFFFFF" strokeOpacity={dark ? 0.16 : 0} strokeWidth={2} />
            {n === 1 ? (
              <Circle cx={C} cy={C} r={R} fill={c.brand} />
            ) : (
              slices.map((s) => <Path key={s.i} d={s.d} fill={fillAt(s.i)} />)
            )}
            {/* thin dividers */}
            {n > 1 &&
              slices.map((s) => {
                const [x, y] = pt(C, C, R, s.i * seg);
                return <Path key={`l${s.i}`} d={`M${C},${C} L${x},${y}`} stroke={RIM} strokeOpacity={0.35} strokeWidth={1.5} />;
              })}

            {slices.map((s) => {
              const [ex, ey] = pt(C, C, R * (n <= 4 ? 0.6 : 0.72), s.mid);
              return (
                <G key={`e${s.i}`} transform={`rotate(${s.mid} ${ex} ${ey})`}>
                  <SvgText x={ex} y={ey + emojiSize * 0.35} fontSize={emojiSize} textAnchor="middle">
                    {s.it.emoji}
                  </SvgText>
                </G>
              );
            })}

            {/* after landing, the other slices dim so the winner stands out */}
            {landed !== null &&
              n > 1 &&
              slices.map((s) =>
                s.i === landed ? (
                  <Path key={`w${s.i}`} d={s.d} fill="none" stroke={c.brand} strokeWidth={5} strokeLinejoin="round" />
                ) : (
                  <Path key={`d${s.i}`} d={s.d} fill="#000" fillOpacity={0.35} />
                ),
              )}

            {/* rim lights at every divider (or every 30° for small wheels) */}
            {Array.from({ length: Math.max(n, 12) }, (_, i) => {
              const step = 360 / Math.max(n, 12);
              const [bx, by] = pt(C, C, C - RIM_W / 2, i * step);
              return <Circle key={`b${i}`} cx={bx} cy={by} r={RIM_W * 0.22} fill={i % 2 ? "#FFFFFF" : c.brand} fillOpacity={i % 2 ? 0.85 : 1} />;
            })}
          </Svg>
        </Animated.View>

        {/* Hub */}
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 18 + C - hub / 2,
            left: C - hub / 2,
            width: hub,
            height: hub,
            borderRadius: hub / 2,
            backgroundColor: RIM,
            borderWidth: 3,
            borderColor: c.brand,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontFamily: fonts.display, fontSize: hub * 0.46, lineHeight: hub * 0.7, color: c.brand }}>؟</Text>
        </View>

        {/* Pointer: a chili drop resting on the rim */}
        <View pointerEvents="none" style={{ position: "absolute", top: 0, left: C - 17 }}>
          <Svg width={34} height={44} viewBox="0 0 34 44">
            <Path d="M17 42 C 9 30, 3 23, 3 15 A 14 14 0 0 1 31 15 C 31 23, 25 30, 17 42 Z" fill={c.accent} stroke="#FFFFFF" strokeWidth={2.5} />
            <Circle cx={17} cy={15} r={5} fill="#FFFFFF" />
          </Svg>
        </View>
      </View>

      <View style={{ minHeight: 58, justifyContent: "center", alignItems: "center" }}>
        {won ? (
          <Animated.View
            style={{
              transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }],
              opacity: pop,
              flexDirection: "row",
              alignItems: "center",
              gap: space.sm,
              backgroundColor: c.brand,
              borderRadius: radius.pill,
              paddingVertical: 8,
              paddingHorizontal: space.xl,
            }}
          >
            <Text style={{ fontSize: 26 }}>{won.emoji}</Text>
            <Text style={{ fontFamily: fonts.display, fontSize: 24, lineHeight: 36, color: c.brandInk }}>{won.name}</Text>
          </Animated.View>
        ) : (
          spinning ? (
            <Txt variant="muted">يلف… ادعوا 🤞</Txt>
          ) : n <= CHIPS_MAX ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 6 }}>
              {items.map((it, i) => (
                <View
                  key={i}
                  style={{ flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: c.bg2, borderRadius: radius.pill, paddingVertical: 4, paddingHorizontal: 10 }}
                >
                  <Text style={{ fontSize: 14 }}>{it.emoji}</Text>
                  <Text style={{ fontFamily: fonts.semibold, fontSize: 13, color: c.ink }}>{it.name}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Txt variant="muted">{`${n} خيارات على الدولاب`}</Txt>
          )
        )}
      </View>

      <Button
        title={spinning ? "يلف…" : won ? "لف مرة ثانية" : "لف الدولاب"}
        variant="dark"
        onPress={onSpinRequest}
        disabled={spinning}
        style={{ alignSelf: "stretch" }}
      />
    </View>
  );
}
