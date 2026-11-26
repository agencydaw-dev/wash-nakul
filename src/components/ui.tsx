import { type ReactNode } from "react";
import { Pressable, ScrollView, Text, View, type StyleProp, type TextProps, type ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { avatarColors, fonts, radius, space, useTheme } from "@/theme";

/* ---------- Text ---------- */

type TxtVariant = "title" | "h3" | "body" | "muted" | "small";

export function Txt({ variant = "body", style, ...rest }: TextProps & { variant?: TxtVariant }) {
  const { c } = useTheme();
  const v = {
    title: { fontFamily: fonts.display, fontSize: 32, lineHeight: 46, color: c.ink },
    h3: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 26, color: c.ink },
    body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 24, color: c.ink },
    muted: { fontFamily: fonts.body, fontSize: 14, lineHeight: 22, color: c.muted },
    small: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 18, color: c.muted },
  }[variant];
  return <Text {...rest} style={[v, style]} />;
}

/* ---------- Screen ---------- */

export function Screen({
  children,
  step,
  scroll = true,
  dock,
}: {
  children: ReactNode;
  step?: 0 | 1 | 2;
  scroll?: boolean;
  dock?: ReactNode;
}) {
  const { c, shadow } = useTheme();
  const insets = useSafeAreaInsets();
  const body = { paddingHorizontal: space.lg, paddingTop: space.sm, paddingBottom: space.xxl, gap: space.lg };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Backdrop />
      {/* App bar */}
      <View
        style={{
          paddingTop: insets.top + space.sm,
          paddingBottom: space.md,
          paddingHorizontal: space.lg,
          flexDirection: "row",
          alignItems: "center",
          gap: space.sm,
          backgroundColor: "transparent",
        }}
      >
        <LinearGradient
          colors={[c.brand2, c.brand]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ width: 34, height: 34, borderRadius: 11, alignItems: "center", justifyContent: "center" }}
        >
          <Text style={{ color: c.brandInk, fontFamily: fonts.display, fontSize: 20, lineHeight: 30 }}>؟</Text>
        </LinearGradient>
        <Text style={{ fontFamily: fonts.display, fontSize: 21, lineHeight: 32, color: c.ink }}>وش ناكل</Text>
        <View style={{ flex: 1 }} />
        {step !== undefined && (
          <View style={{ flexDirection: "row", gap: 5 }} accessibilityLabel={`الخطوة ${step + 1} من 3`}>
            {[0, 1, 2].map((i) => (
              <View
                key={i}
                style={{
                  width: i === step ? 22 : 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: i <= step ? c.brand : c.line,
                }}
              />
            ))}
          </View>
        )}
      </View>

      {scroll ? (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={body}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, body]}>{children}</View>
      )}

      {dock ? (
        <View
          style={[
            shadow,
            {
              paddingHorizontal: space.lg,
              paddingTop: space.md,
              paddingBottom: Math.max(insets.bottom, space.md),
              backgroundColor: c.surface,
              borderTopLeftRadius: radius.lg,
              borderTopRightRadius: radius.lg,
              gap: space.sm,
            },
          ]}
        >
          {dock}
        </View>
      ) : (
        <View style={{ height: insets.bottom }} />
      )}
    </View>
  );
}

/* ---------- Button ---------- */

export function Button({
  title,
  onPress,
  variant = "primary",
  disabled,
  small,
  style,
}: {
  title: string;
  onPress?: () => void;
  variant?: "primary" | "secondary" | "dark" | "quiet";
  disabled?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { c } = useTheme();
  const h = small ? 40 : 54;
  const fg = variant === "primary" ? c.brandInk : variant === "dark" ? c.bg : variant === "quiet" ? c.accent : c.ink;
  const label = (
    <Text style={{ color: fg, fontFamily: fonts.bold, fontSize: small ? 14 : 16, lineHeight: small ? 22 : 26 }}>
      {title}
    </Text>
  );
  const box: ViewStyle = {
    height: h,
    borderRadius: small ? radius.sm : radius.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: small ? space.md : space.xl,
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        { opacity: disabled ? 0.45 : 1, transform: [{ scale: pressed && !disabled ? 0.97 : 1 }] },
        style,
      ]}
    >
      {variant === "primary" ? (
        <LinearGradient colors={[c.brand2, c.brand]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={box}>
          {label}
        </LinearGradient>
      ) : (
        <View
          style={[
            box,
            variant === "secondary" && { backgroundColor: c.surface, borderWidth: 1, borderColor: c.line },
            variant === "dark" && { backgroundColor: c.ink },
          ]}
        >
          {label}
        </View>
      )}
    </Pressable>
  );
}

/* ---------- Card / SectionTitle ---------- */

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { c, shadow } = useTheme();
  return (
    <View style={[shadow, { backgroundColor: c.surface, borderRadius: radius.lg, padding: space.lg }, style]}>
      {children}
    </View>
  );
}

export function SectionTitle({ title, meta }: { title: string; meta?: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: space.sm }}>
      <Txt variant="h3">{title}</Txt>
      {meta ? <Txt variant="small">{meta}</Txt> : null}
    </View>
  );
}

/* ---------- Avatars ---------- */

const hash = (s: string) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
};

export function Avatar({ label, seed, size = 34 }: { label: string; seed: string; size?: number }) {
  const { c } = useTheme();
  const initial = Array.from(label.trim())[0] ?? "؟";
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: avatarColors[hash(seed) % avatarColors.length],
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 2,
        borderColor: c.surface,
      }}
    >
      <Text style={{ color: "#fff", fontFamily: fonts.bold, fontSize: size * 0.42, lineHeight: size * 0.62 }}>
        {initial}
      </Text>
    </View>
  );
}

export function AvatarStack({ ids, label, max = 4 }: { ids: string[]; label: (id: string) => string; max?: number }) {
  const { c } = useTheme();
  const size = 26;
  const extra = ids.length - max;
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      {ids.slice(0, max).map((id, i) => (
        <View key={id} style={{ marginStart: i ? -8 : 0 }}>
          <Avatar label={label(id)} seed={id} size={size} />
        </View>
      ))}
      {extra > 0 && (
        <View
          style={{
            marginStart: -8,
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: c.bg2,
            borderWidth: 2,
            borderColor: c.surface,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontFamily: fonts.bold, fontSize: 10, color: c.muted }}>+{extra}</Text>
        </View>
      )}
    </View>
  );
}

/* ---------- Segmented ---------- */

export function Segmented<K extends string>({
  options,
  value,
  onChange,
}: {
  options: { key: K; label: string }[];
  value: K;
  onChange: (k: K) => void;
}) {
  const { c, shadow } = useTheme();
  return (
    <View style={{ flexDirection: "row", backgroundColor: c.bg2, borderRadius: radius.md, padding: 4, gap: 4 }}>
      {options.map((o) => {
        const on = o.key === value;
        return (
          <Pressable
            key={o.key}
            onPress={() => onChange(o.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            style={[
              { flex: 1, height: 42, borderRadius: radius.sm, alignItems: "center", justifyContent: "center" },
              on && [shadow, { backgroundColor: c.surface }],
            ]}
          >
            <Text style={{ fontFamily: on ? fonts.bold : fonts.medium, fontSize: 14, color: on ? c.ink : c.muted }}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Calm screen background: a soft warm wash from the top and a faint ضوء-yellow glow, no hard edges. */
export function Backdrop() {
  const { c, dark } = useTheme();
  return (
    <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, overflow: "hidden" }}>
      <LinearGradient colors={[c.bgTop, c.bg]} locations={[0, 0.55]} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} />
      <View style={{ position: "absolute", width: 460, height: 460, borderRadius: 230, top: -260, right: -140, backgroundColor: c.glow, opacity: dark ? 0.06 : 0.12 }} />
      <View style={{ position: "absolute", width: 300, height: 300, borderRadius: 150, top: -170, right: -60, backgroundColor: c.glow, opacity: dark ? 0.05 : 0.1 }} />
    </View>
  );
}
