import { MODES, type Item, type ModeId } from "@/data/modes";

export type Pick = "like" | "veto";
export type Picks = Record<string, Pick>; // item name -> pick

export type Row = Item & { likers: string[]; vetoers: string[]; tie: number };
export type ScoreResult = { ranked: Row[]; out: Row[]; allVetoed: boolean; tied: Row[] };

/**
 * Ranks a mode's items for a group. Any veto knocks an item out; the rest rank by likes.
 * `stable` breaks ties by list order (needed so every phone in a room agrees);
 * otherwise ties break randomly.
 */
export function score(mode: ModeId, people: string[], picksOf: (p: string) => Picks | undefined, stable: boolean): ScoreResult {
  const rows: Row[] = MODES[mode].items.map((item, idx) => {
    const likers: string[] = [];
    const vetoers: string[] = [];
    for (const p of people) {
      const s = picksOf(p)?.[item.name];
      if (s === "like") likers.push(p);
      if (s === "veto") vetoers.push(p);
    }
    return { ...item, likers, vetoers, tie: stable ? idx : Math.random() };
  });
  const alive = rows.filter((r) => !r.vetoers.length);
  const pool = alive.length ? alive : rows.slice();
  pool.sort((a, b) => b.likers.length - a.likers.length || a.vetoers.length - b.vetoers.length || a.tie - b.tie);
  const best = pool[0]?.likers.length ?? 0;
  const tied = best > 0 ? pool.filter((r) => r.likers.length === best) : [];
  return { ranked: pool, out: rows.filter((r) => r.vetoers.length), allVetoed: !alive.length, tied };
}

/** One sentence explaining the winner. */
export function why(s: ScoreResult, groupSize: number): string {
  if (s.allVetoed) return "كل الخيارات عليها فيتو من أحد! هذا أقل واحد عليه اعتراض.";
  const best = s.ranked[0]?.likers.length ?? 0;
  if (best === 0) return "محد اختار شي، فهذا أول خيار ما عليه فيتو. أو لفوا الدولاب.";
  if (best === groupSize) return "الكل يبيه. ما يحتاج نقاش.";
  return `${best} من ${groupSize} يبونه، ومحد قال لا.`;
}

/** Items the wheel should spin over after a result: the tie if there is one, else the top 6. */
export function wheelPool(s: ScoreResult): Item[] {
  const list = s.tied.length > 1 ? s.tied : s.ranked.slice(0, 6);
  return list.map(({ emoji, name }) => ({ emoji, name }));
}

/** Cycles a tile: none → like → veto → none. */
export function nextPick(cur: Pick | undefined): Pick | undefined {
  return cur === undefined ? "like" : cur === "like" ? "veto" : undefined;
}
