import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing, Platform, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MODES, type ModeId } from "@/data/modes";
import { why, wheelPool, type ScoreResult } from "@/logic/score";
import { fonts, radius, space, useTheme } from "@/theme";
import { AvatarStack, Card, SectionTitle, Txt } from "@/components/ui";
import { Wheel, type Spin } from "@/components/Wheel";
import { SponsoredCard } from "@/components/SponsoredCard";

const celebrated = new Set<string>();

const countPeople = (n: number) =>
  n === 1 ? "شخص واحد" : n === 2 ? "شخصين" : n <= 10 ? `${n} أشخاص` : `${n} شخص`;

/** A few falling pieces over the winner card, played once per key; skipped with reduce motion. */
function Confetti({ celebrateKey, width }: { celebrateKey: string; width: number }) {
  const { c } = useTheme();
  const [play, setPlay] = useState(false);
  const pieces = useRef(
    Array.from({ length: 18 }, (_, i) => ({
      v: new Animated.Value(0),
      x: Math.random(),
      drift: (Math.random() - 0.5) * 60,
      spinTo: (Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 360),
      delay: Math.random() * 350,
      size: 6 + Math.random() * 6,
      i,
    })),
  ).current;

  useEffect(() => {
    if (!celebrateKey || celebrated.has(celebrateKey)) return;
    celebrated.add(celebrateKey);
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduce) => {
        if (!live || reduce) return;
        setPlay(true);
        Animated.parallel(
          pieces.map((p) =>
            Animated.timing(p.v, {
              toValue: 1,
              duration: 1700,
              delay: p.delay,
              easing: Easing.out(Easing.quad),
              useNativeDriver: Platform.OS !== "web",
            }),
          ),
        ).start(() => live && setPlay(false));
      });
    return () => {
      live = false;
    };
  }, [celebrateKey, pieces]);

  if (!play || !width) return null;
  const colors = ["#FFFFFF", c.amber, "#FFE3C2", c.rose, "#FFD166"];
  return (
    <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, overflow: "hidden" }}>
      {pieces.map((p) => (
        <Animated.View
          key={p.i}
          style={{
            position: "absolute",
            top: -12,
            left: p.x * width,
            width: p.size,
            height: p.size * 1.6,
            borderRadius: 2,
            backgroundColor: colors[p.i % colors.length],
            opacity: p.v.interpolate({ inputRange: [0, 0.8, 1], outputRange: [1, 1, 0] }),
            transform: [
              { translateY: p.v.interpolate({ inputRange: [0, 1], outputRange: [0, 260] }) },
              { translateX: p.v.interpolate({ inputRange: [0, 1], outputRange: [0, p.drift] }) },
              { rotate: p.v.interpolate({ inputRange: [0, 1], outputRange: ["0deg", `${p.spinTo}deg`] }) },
            ],
          }}
        />
      ))}
    </View>
  );
}

export function ResultView({
  mode,
  result,
  groupSize,
  label,
  spin,
  onSpinRequest,
  celebrateKey,
}: {
  mode: ModeId;
  result: ScoreResult;
  groupSize: number;
  label: (id: string) => string;
  spin?: Spin | null;
  onSpinRequest: () => void;
  celebrateKey: string;
}) {
  const { c, shadow } = useTheme();
  const [cardW, setCardW] = useState(0);
  const winner = result.ranked[0];
  if (!winner) return null;

  const size = Math.max(groupSize, 1);
  const top = result.ranked.slice(0, 6);
  const tie = result.tied.length > 1;

  return (
    <View style={{ gap: space.lg }}>
      {/* Winner */}
      <View style={[shadow, { borderRadius: radius.lg }]} onLayout={(e) => setCardW(e.nativeEvent.layout.width)}>
        <LinearGradient
          colors={[c.brand2, c.brand]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: radius.lg, padding: space.xl, alignItems: "center", gap: space.sm, overflow: "hidden" }}
        >
          <Text style={{ color: "rgba(255,255,255,0.85)", fontFamily: fonts.semibold, fontSize: 14 }}>
            {tie ? "تعادل! الأقرب:" : `${MODES[mode].q}؟ القرار:`}
          </Text>
          <View
            style={{
              width: 84,
              height: 84,
              borderRadius: 42,
              backgroundColor: "rgba(255,255,255,0.22)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 44 }}>{winner.emoji}</Text>
          </View>
          <Text
            style={{ color: "#fff", fontFamily: fonts.display, fontSize: 42, lineHeight: 60, textAlign: "center" }}
            accessibilityRole="header"
          >
            {winner.name}
          </Text>
          <Text style={{ color: "rgba(255,255,255,0.92)", fontFamily: fonts.medium, fontSize: 14, lineHeight: 22, textAlign: "center" }}>
            {why(result, groupSize)}
          </Text>
          <Confetti celebrateKey={celebrateKey} width={cardW} />
        </LinearGradient>
      </View>

      {/* Ranking */}
      <Card>
        <SectionTitle title="الترتيب" meta={countPeople(groupSize)} />
        <View style={{ gap: space.md }}>
          {top.map((r, i) => {
            const pct = Math.round((r.likers.length / size) * 100);
            return (
              <View key={r.name} style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
                <Text style={{ width: 18, fontFamily: fonts.bold, fontSize: 14, color: i === 0 ? c.brand : c.muted, textAlign: "center" }}>
                  {i + 1}
                </Text>
                <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: c.bg2, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ fontSize: 20 }}>{r.emoji}</Text>
                </View>
                <View style={{ flex: 1, gap: 5 }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <Txt variant="body" style={{ fontFamily: fonts.semibold }} numberOfLines={1}>
                      {r.name}
                    </Txt>
                    <Txt variant="small">{r.likers.length ? `${r.likers.length} يبونه` : "—"}</Txt>
                  </View>
                  <View style={{ height: 8, borderRadius: 4, backgroundColor: c.bg2, overflow: "hidden", flexDirection: "row" }}>
                    {pct > 0 && (
                      <LinearGradient
                        colors={[c.brand2, c.brand]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={{ width: `${pct}%`, height: "100%", borderRadius: 4 }}
                      />
                    )}
                  </View>
                </View>
                {r.likers.length > 0 && <AvatarStack ids={r.likers} label={label} max={3} />}
              </View>
            );
          })}
        </View>
      </Card>

      {/* Vetoed */}
      {result.out.length > 0 && (
        <Card>
          <SectionTitle title="عليها فيتو" meta={`${result.out.length}`} />
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.sm }}>
            {result.out.map((r) => (
              <View
                key={r.name}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                  backgroundColor: c.noBg,
                  borderRadius: radius.pill,
                  paddingVertical: 5,
                  paddingHorizontal: space.md,
                }}
              >
                <Text style={{ fontSize: 14, opacity: 0.6 }}>{r.emoji}</Text>
                <Text style={{ fontFamily: fonts.semibold, fontSize: 13, color: c.no, textDecorationLine: "line-through" }}>{r.name}</Text>
                <Text style={{ fontFamily: fonts.body, fontSize: 12, color: c.muted }}>{r.vetoers.map(label).join("، ")}</Text>
              </View>
            ))}
          </View>
        </Card>
      )}

      <SponsoredCard mode={mode} winner={winner.name} />

      <Card>
        <Wheel
          items={wheelPool(result)}
          spin={spin}
          onSpinRequest={onSpinRequest}
          label={tie ? "تعادل! خلوا الدولاب يحسم" : "مو مقتنعين؟ لفوا على أعلى الخيارات"}
        />
      </Card>
    </View>
  );
}
