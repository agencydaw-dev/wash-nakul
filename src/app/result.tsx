import { useMemo, useState } from "react";
import { View } from "react-native";
import { Redirect, router } from "expo-router";
import { score, wheelPool } from "@/logic/score";
import { useSession } from "@/state/session";
import { ResultView } from "@/components/ResultView";
import { AdBanner } from "@/components/AdBanner";
import type { Spin } from "@/components/Wheel";
import { Button, Screen } from "@/components/ui";
import { space } from "@/theme";

const same = (s: string) => s;

export default function ResultScreen() {
  const { mode, people, picks, resultN, start, reset } = useSession();
  const [spin, setSpin] = useState<Spin | null>(null);

  // Score once per shown result so random tie-breaks don't reshuffle on re-render (or on reset while leaving).
  const result = useMemo(
    () => score(mode, people, (p) => picks[p], false),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [resultN],
  );

  if (!people.length) return <Redirect href="/" />;

  const onSpinRequest = () => {
    const n = wheelPool(result).length;
    setSpin((s) => ({ pick: Math.floor(Math.random() * n), j: Math.random() - 0.5, n: (s?.n ?? 0) + 1 }));
  };
  const newRound = () => {
    reset();
    if (router.canDismiss()) router.dismissAll();
    else router.replace("/");
  };
  const again = () => {
    start();
    router.replace("/pick");
  };

  return (
    <Screen
      step={2}
      dock={
        <>
          <AdBanner />
          <View style={{ flexDirection: "row", gap: space.sm }}>
            <Button title="جولة جديدة" onPress={newRound} style={{ flex: 1 }} />
            <Button title="نعيد الاختيار" variant="secondary" onPress={again} />
          </View>
        </>
      }
    >
      <ResultView
        mode={mode}
        result={result}
        groupSize={people.length}
        label={same}
        spin={spin}
        onSpinRequest={onSpinRequest}
        celebrateKey={`phone-${resultN}`}
      />
    </Screen>
  );
}
