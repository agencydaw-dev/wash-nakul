import { Text, View } from "react-native";
import { Redirect, router } from "expo-router";
import { MODES } from "@/data/modes";
import { useSession } from "@/state/session";
import { Legend, Tiles } from "@/components/Tiles";
import { Avatar, Button, Card, Screen, Txt } from "@/components/ui";
import { fonts, space, useTheme } from "@/theme";

const EMPTY = {};

export default function PickScreen() {
  const { c } = useTheme();
  const { mode, people, picks, turn, tap, setTurn, finish } = useSession();

  if (!people.length) return <Redirect href="/" />;

  const i = Math.min(turn, people.length - 1);
  const person = people[i];
  const mine = picks[person] ?? EMPTY;
  const last = i === people.length - 1;

  const next = () => {
    if (last) {
      finish();
      router.replace("/result");
    } else setTurn(i + 1);
  };
  const back = () => (i > 0 ? setTurn(i - 1) : router.back());

  return (
    <Screen
      key={i} // remount per person so the list starts from the top
      step={1}
      dock={
        <View style={{ flexDirection: "row", gap: space.sm }}>
          <Button title={last ? "طلّع النتيجة 🎉" : `التالي: ${people[i + 1]}`} onPress={next} style={{ flex: 1 }} />
          <Button title="رجوع" variant="secondary" onPress={back} />
        </View>
      }
    >
      <Card style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
        <Avatar label={person} seed={person} size={52} />
        <View style={{ flex: 1 }}>
          <Txt variant="small">دورك يا</Txt>
          <Text style={{ fontFamily: fonts.display, fontSize: 26, lineHeight: 38, color: c.ink }} numberOfLines={1}>
            {person}
          </Text>
        </View>
        <View style={{ alignItems: "flex-end", gap: 6 }}>
          <Txt variant="small">
            {i + 1} من {people.length}
          </Txt>
          <View style={{ flexDirection: "row", gap: 4 }}>
            {people.map((p, k) => (
              <View
                key={p}
                style={{ width: k === i ? 16 : 7, height: 7, borderRadius: 4, backgroundColor: k <= i ? c.brand : c.line }}
              />
            ))}
          </View>
        </View>
      </Card>

      <Txt variant="muted">{MODES[mode].q}؟ اختر اللي تبيه، وحط فيتو على اللي ما تبيه.</Txt>
      <Tiles mode={mode} picks={mine} onTap={(item) => tap(person, item)} />
      <Legend picks={mine} />
    </Screen>
  );
}
