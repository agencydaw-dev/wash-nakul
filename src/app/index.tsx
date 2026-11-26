import { useState } from "react";
import { Modal, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MODES, MODE_ORDER, type ModeId } from "@/data/modes";
import { hasFirebase } from "@/config";
import { useSession } from "@/state/session";
import { usePremium } from "@/services/premium";
import { RoomEntry } from "@/components/RoomEntry";
import { Wheel, type Spin } from "@/components/Wheel";
import { Avatar, Button, Card, Screen, SectionTitle, Segmented, Txt } from "@/components/ui";
import { fonts, radius, space, useTheme } from "@/theme";

type Way = "room" | "phone";

function ModeCard({ id, on, locked, onPress }: { id: ModeId; on: boolean; locked: boolean; onPress: () => void }) {
  const { c, shadow } = useTheme();
  const m = MODES[id];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      accessibilityLabel={`${m.name}${locked ? "، مميز" : ""}`}
      style={({ pressed }) => [
        shadow,
        {
          width: 92,
          paddingVertical: space.md,
          alignItems: "center",
          gap: 6,
          backgroundColor: c.surface,
          borderRadius: 20,
          borderWidth: 2,
          borderColor: on ? c.brand : c.surface,
          transform: [{ scale: pressed ? 0.96 : 1 }],
        },
      ]}
    >
      <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: on ? c.brand + "33" : c.bg2, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ fontSize: 24, opacity: locked ? 0.55 : 1 }}>{m.icon}</Text>
      </View>
      <Text style={{ fontFamily: fonts.bold, fontSize: 14, color: c.ink }}>{m.name}</Text>
      {(on || locked) && (
        <View
          style={{
            position: "absolute",
            top: 6,
            end: 6,
            width: 20,
            height: 20,
            borderRadius: 10,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: on ? c.brand : c.bg2,
          }}
        >
          <Text style={{ fontSize: on ? 11 : 10, color: on ? c.brandInk : "#fff", fontFamily: fonts.bold }}>{on ? "✓" : "🔒"}</Text>
        </View>
      )}
    </Pressable>
  );
}

export default function Home() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { mode, setMode, people, addPerson, removePerson, start } = useSession();
  const { isPremium } = usePremium();
  const [way, setWay] = useState<Way>(hasFirebase() ? "room" : "phone");
  const [name, setName] = useState("");
  const [quick, setQuick] = useState(false);
  const [spin, setSpin] = useState<Spin | null>(null);

  const m = MODES[mode];
  const locked = (id: ModeId) => !!MODES[id].premium && !isPremium;

  const pickMode = (id: ModeId) => (locked(id) ? router.push("/paywall") : setMode(id));
  const add = () => {
    addPerson(name);
    setName("");
  };
  const go = () => {
    if (locked(mode)) return router.push("/paywall");
    start();
    router.push("/pick");
  };
  const spinNow = () =>
    setSpin((s) => ({ pick: Math.floor(Math.random() * m.items.length), j: Math.random() - 0.5, n: (s?.n ?? 0) + 1 }));
  const openWheel = () => {
    if (locked(mode)) return router.push("/paywall");
    setQuick(true);
    spinNow();
  };

  const dock =
    way === "phone" ? (
      <View style={{ flexDirection: "row", gap: space.sm }}>
        <Button title="يلا نبدأ" onPress={go} disabled={!people.length} style={{ flex: 1 }} />
        <Button title="لف الدولاب 🎡" variant="secondary" onPress={openWheel} />
      </View>
    ) : undefined;

  return (
    <Screen step={0} dock={dock}>
      <View style={{ gap: 2, paddingTop: space.sm }}>
        <Txt variant="title">{m.title}</Txt>
        <Txt variant="muted">كل واحد يختار اللي يبيه، والتطبيق يطلّع القرار بدون زعل.</Txt>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginHorizontal: -space.lg, flexGrow: 0 }}
        contentContainerStyle={{ paddingHorizontal: space.lg, paddingVertical: 6, gap: 10 }}
      >
        {MODE_ORDER.map((id) => (
          <ModeCard key={id} id={id} on={id === mode} locked={locked(id)} onPress={() => pickMode(id)} />
        ))}
      </ScrollView>

      <Segmented<Way>
        options={[
          { key: "room", label: "كل واحد من جواله" },
          { key: "phone", label: "جوال واحد للكل" },
        ]}
        value={way}
        onChange={setWay}
      />

      {way === "room" ? (
        <RoomEntry mode={mode} />
      ) : (
        <Card>
          <SectionTitle title="مين معك؟" meta={`${people.length}`} />
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.sm }}>
            {people.map((p, i) => (
              <View
                key={p}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                  backgroundColor: c.bg2,
                  borderRadius: radius.pill,
                  paddingVertical: 4,
                  paddingStart: 4,
                  paddingEnd: 6,
                }}
              >
                <Avatar label={p} seed={p} size={28} />
                <Text style={{ fontFamily: fonts.semibold, fontSize: 14, color: c.ink }}>{p}</Text>
                <Pressable
                  onPress={() => removePerson(i)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={`احذف ${p}`}
                  style={{ width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center" }}
                >
                  <Text style={{ color: c.muted, fontSize: 13, fontFamily: fonts.bold }}>✕</Text>
                </Pressable>
              </View>
            ))}
          </View>
          <View style={{ flexDirection: "row", gap: space.sm, marginTop: space.md }}>
            <TextInput
              value={name}
              onChangeText={setName}
              onSubmitEditing={add}
              placeholder="اسم شخص"
              placeholderTextColor={c.muted}
              returnKeyType="done"
              submitBehavior="submit"
              maxLength={20}
              style={{
                flex: 1,
                height: 44,
                borderRadius: radius.sm,
                borderWidth: 1,
                borderColor: c.line,
                backgroundColor: c.bg,
                paddingHorizontal: space.md,
                fontFamily: fonts.body,
                fontSize: 15,
                color: c.ink,
              }}
            />
            <Button title="أضف" variant="dark" small onPress={add} disabled={!name.trim()} style={{ width: 72 }} />
          </View>
          {!people.length && (
            <Txt variant="small" style={{ marginTop: space.sm }}>
              أضف شخص واحد على الأقل.
            </Txt>
          )}
        </Card>
      )}

      <View style={{ flexDirection: "row", justifyContent: "center", gap: space.xl, paddingTop: space.sm }}>
        <Pressable onPress={() => router.push("/restaurants")} hitSlop={8}>
          <Txt variant="small" style={{ color: c.ink }}>عندك مطعم؟ أضفه</Txt>
        </Pressable>
        {!isPremium && (
          <Pressable onPress={() => router.push("/paywall")} hitSlop={8}>
            <Txt variant="small" style={{ color: c.accent }}>النسخة المميزة ✨</Txt>
          </Pressable>
        )}
      </View>

      <Modal visible={quick} transparent animationType="fade" onRequestClose={() => setQuick(false)}>
        <Pressable style={{ flex: 1, backgroundColor: "rgba(18,18,18,0.55)", justifyContent: "flex-end" }} onPress={() => setQuick(false)}>
          <Pressable
            onPress={() => {}}
            style={{
              backgroundColor: c.surface,
              borderTopLeftRadius: radius.xl,
              borderTopRightRadius: radius.xl,
              padding: space.xl,
              paddingBottom: Math.max(insets.bottom, space.xl),
              gap: space.lg,
            }}
          >
            <Wheel items={m.items} spin={spin} onSpinRequest={spinNow} label={`${m.q}؟ الدولاب يقرر`} />
            <Button title="تم" variant="secondary" onPress={() => setQuick(false)} />
          </Pressable>
        </Pressable>
      </Modal>
    </Screen>
  );
}
