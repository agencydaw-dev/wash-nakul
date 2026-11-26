import { useMemo, useRef, useState } from "react";
import { ScrollView, Share, StyleSheet, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as Clipboard from "expo-clipboard";
import { MODES } from "@/data/modes";
import { score, wheelPool } from "@/logic/score";
import { useRoom, type Member } from "@/services/rooms";
import { toDigits } from "@/components/RoomEntry";
import { Avatar, Button, Card, Screen, SectionTitle, Txt } from "@/components/ui";
import { Legend, Tiles } from "@/components/Tiles";
import { ResultView } from "@/components/ResultView";
import { AdBanner } from "@/components/AdBanner";
import { fonts, radius, space, useTheme } from "@/theme";

export default function RoomScreen() {
  const { c } = useTheme();
  const params = useLocalSearchParams<{ code: string }>();
  const code = toDigits(String(params.code ?? "")).slice(0, 4);
  const r = useRoom(code);
  const { room, members, me, mine, done } = r;

  const leave = async () => {
    await r.leave();
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  const ids = useMemo(() => members.map((m) => m.uid), [members]);
  const byId = useMemo(() => Object.fromEntries(members.map((m) => [m.uid, m])) as Record<string, Member>, [members]);
  const label = (id: string) => byId[id]?.name || "ضيف";
  const result = useMemo(
    () => (room ? score(room.mode, ids, (id) => byId[id]?.picks, true) : null),
    [room, ids, byId],
  );

  if (r.needsName) return <NameGate code={code} error={r.error} onJoin={r.join} onLeave={leave} />;

  if (!room || !result) {
    return (
      <Screen>
        <Card style={{ margin: space.lg }}>
          <Txt variant="h3">{r.error ?? "جاري الدخول للغرفة…"}</Txt>
          {r.stale && !r.error ? <Txt variant="muted">الاتصال بطيء…</Txt> : null}
          <Button title="رجوع" variant="secondary" small onPress={leave} style={{ marginTop: space.md }} />
        </Card>
      </Screen>
    );
  }

  const mode = MODES[room.mode];
  const doneCount = members.filter((m) => m.done).length;

  const dock = room.revealed ? (
    <View style={{ gap: space.sm }}>
      <AdBanner />
      <Button title="جولة جديدة للكل" onPress={r.newRound} />
    </View>
  ) : (
    <View style={styles.dockRow}>
      <Button
        title="خلصت ✓"
        variant={done ? "dark" : "secondary"}
        onPress={() => r.setDone(!done)}
        style={{ flex: 1 }}
      />
      <Button title="طلّع النتيجة" onPress={r.reveal} style={{ flex: 1.4 }} />
    </View>
  );

  return (
    <Screen step={room.revealed ? 2 : 1} scroll dock={dock}>
      <View style={{ padding: space.lg, gap: space.lg }}>
        <CodeCard code={code} modeName={mode.name} onLeave={leave} />

        {r.stale || r.error ? (
          <Txt variant="small" style={{ color: r.error ? c.no : c.muted, textAlign: "center" }}>
            {r.error ?? "الاتصال بطيء…"}
          </Txt>
        ) : null}

        <View>
          <SectionTitle title="اللي بالغرفة" meta={`${doneCount} من ${members.length} خلصوا`} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.md }}>
            {members.map((m) => (
              <View key={m.uid} style={styles.member}>
                <Avatar label={m.name || "؟"} seed={m.uid} size={44} />
                <Txt variant="small" numberOfLines={1} style={{ maxWidth: 64 }}>
                  {m.uid === me ? "أنت" : m.name}
                </Txt>
                <Txt variant="small" style={{ color: m.done ? c.yes : c.muted }}>{m.done ? "✓" : "…"}</Txt>
              </View>
            ))}
          </ScrollView>
        </View>

        {room.revealed ? (
          <ResultView
            mode={room.mode}
            result={result}
            groupSize={members.length}
            label={label}
            spin={room.spin}
            onSpinRequest={() => r.requestSpin(wheelPool(result))}
            celebrateKey={`${code}-${room.round}`}
          />
        ) : (
          <View style={{ gap: space.md }}>
            <SectionTitle title={`${mode.q}؟ اختر اللي تبيه`} />
            <Legend picks={mine} />
            <Tiles mode={room.mode} picks={mine} onTap={r.setPick} />
          </View>
        )}
      </View>
    </Screen>
  );
}

function CodeCard({ code, modeName, onLeave }: { code: string; modeName: string; onLeave: () => void }) {
  const { c } = useTheme();
  const [copied, setCopied] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);

  const copy = async () => {
    await Clipboard.setStringAsync(code).catch(() => false);
    setCopied(true);
    if (t.current) clearTimeout(t.current);
    t.current = setTimeout(() => setCopied(false), 1800);
  };
  const share = () =>
    Share.share({ message: `تعال نقرر وش ناكل! ادخل كود الغرفة ${code} في تطبيق وش ناكل` }).catch(() => {});

  return (
    <Card>
      <View style={styles.cardTop}>
        <Txt variant="muted">كود غرفة {modeName}</Txt>
        <Button title="خروج" variant="quiet" small onPress={onLeave} />
      </View>
      <Txt style={[styles.digits, { color: c.ink }]} selectable accessibilityLabel={`كود الغرفة ${code.split("").join(" ")}`}>
        {code}
      </Txt>
      <View style={styles.dockRow}>
        <Button title="انسخ" variant="secondary" small onPress={copy} style={{ flex: 1 }} />
        <Button title="شارك" variant="dark" small onPress={share} style={{ flex: 1 }} />
      </View>
      {copied ? <Txt variant="small" style={{ color: c.yes, textAlign: "center", marginTop: space.sm }}>تم نسخ الكود ✓</Txt> : null}
    </Card>
  );
}

function NameGate({ code, error, onJoin, onLeave }: { code: string; error: string | null; onJoin: (n: string) => Promise<void>; onLeave: () => void }) {
  const { c } = useTheme();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (busy || !name.trim()) return;
    setBusy(true);
    await onJoin(name);
    setBusy(false);
  };
  return (
    <Screen>
      <Card style={{ margin: space.lg, gap: space.md }}>
        <Txt variant="h3">تدخل غرفة {code}</Txt>
        <Txt variant="muted">وش اسمك؟ عشان الشلة تعرفك</Txt>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="مثلاً: نورة"
          placeholderTextColor={c.muted}
          maxLength={20}
          autoFocus
          onSubmitEditing={submit}
          style={[styles.input, { backgroundColor: c.bg2, color: c.ink, borderColor: c.line }]}
        />
        {error ? <Txt variant="small" style={{ color: c.no }}>{error}</Txt> : null}
        <Button title={busy ? "لحظة…" : "ادخل"} onPress={submit} disabled={busy || !name.trim()} />
        <Button title="رجوع" variant="quiet" small onPress={onLeave} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  dockRow: { flexDirection: "row", gap: space.sm },
  member: { alignItems: "center", gap: 2, minWidth: 56 },
  cardTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  digits: { fontFamily: fonts.display, fontSize: 56, lineHeight: 80, letterSpacing: 10, textAlign: "center", marginVertical: space.sm, writingDirection: "ltr" },
  input: { borderWidth: 1, borderRadius: radius.md, paddingHorizontal: space.lg, paddingVertical: space.md, fontFamily: fonts.medium, fontSize: 16 },
});
