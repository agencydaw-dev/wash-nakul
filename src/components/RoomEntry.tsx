import { useEffect, useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import { router } from "expo-router";
import { MODES, type ModeId } from "@/data/modes";
import { hasFirebase } from "@/config";
import { createRoom, getNickname, joinRoom, saveNickname } from "@/services/rooms";
import { Button, Card, Txt } from "@/components/ui";
import { fonts, radius, space, useTheme } from "@/theme";

/** Arabic-Indic (٠-٩) and Persian (۰-۹) digits → ASCII, everything else dropped. */
export const toDigits = (s: string) =>
  s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0)).replace(/\D/g, "");

export function RoomEntry({ mode }: { mode: ModeId }) {
  const { c } = useTheme();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState<"create" | "join" | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getNickname().then((n) => n && setName((cur) => cur || n));
  }, []);

  if (!hasFirebase()) {
    return (
      <Card>
        <Txt variant="h3">الغرف تحتاج تجهيز</Txt>
        <Txt variant="muted" style={{ marginTop: space.xs }}>
          ميزة «كل واحد من جواله» تشتغل بعد ربط السيرفر. استخدموا «جوال واحد للكل» حالياً.
        </Txt>
      </Card>
    );
  }

  const go = async (kind: "create" | "join") => {
    if (busy) return;
    setError(null);
    if (!name.trim()) return setError("اكتب اسمك أول");
    if (kind === "join" && code.length !== 4) return setError("الكود لازم يكون ٤ أرقام");
    setBusy(kind);
    try {
      const target = kind === "create" ? await createRoom(mode, name) : (await joinRoom(code, name), code);
      router.push({ pathname: "/room/[code]", params: { code: target } });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const input = [styles.input, { backgroundColor: c.bg2, color: c.ink, borderColor: c.line }];

  return (
    <Card>
      <Txt variant="small" style={{ color: c.muted, marginBottom: space.xs }}>اسمك</Txt>
      <TextInput
        value={name}
        onChangeText={setName}
        onEndEditing={() => name.trim() && saveNickname(name)}
        placeholder="مثلاً: فهد"
        placeholderTextColor={c.muted}
        maxLength={20}
        style={input}
        returnKeyType="done"
      />
      <Button
        title={busy === "create" ? "لحظة…" : `أنشئ غرفة ${MODES[mode].name}`}
        onPress={() => go("create")}
        disabled={!!busy}
        style={{ marginTop: space.md }}
      />

      <View style={styles.divider}>
        <View style={[styles.line, { backgroundColor: c.line }]} />
        <Txt variant="small" style={{ color: c.muted }}>عندك كود؟</Txt>
        <View style={[styles.line, { backgroundColor: c.line }]} />
      </View>

      <View style={styles.row}>
        <TextInput
          value={code}
          onChangeText={(t) => setCode(toDigits(t).slice(0, 4))}
          placeholder="١٢٣٤"
          placeholderTextColor={c.muted}
          keyboardType="number-pad"
          maxLength={4}
          style={[input, styles.code]}
          onSubmitEditing={() => go("join")}
        />
        <Button title={busy === "join" ? "لحظة…" : "ادخل"} variant="dark" onPress={() => go("join")} disabled={!!busy} />
      </View>

      {error ? <Txt variant="small" style={{ color: c.no, marginTop: space.sm }}>{error}</Txt> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    fontFamily: fonts.medium,
    fontSize: 16,
  },
  divider: { flexDirection: "row", alignItems: "center", gap: space.sm, marginVertical: space.lg },
  line: { flex: 1, height: StyleSheet.hairlineWidth },
  row: { flexDirection: "row", alignItems: "center", gap: space.sm },
  code: { flex: 1, textAlign: "center", fontFamily: fonts.display, fontSize: 22, letterSpacing: 6, paddingVertical: space.sm },
});

export default RoomEntry;
