import { create } from "zustand";
import type { ModeId } from "@/data/modes";
import { nextPick, type Picks } from "@/logic/score";

/** Single-phone ("جوال واحد للكل") game state. Rooms keep their own state in src/services/rooms.ts. */
type Session = {
  mode: ModeId;
  people: string[];
  picks: Record<string, Picks>; // person -> picks
  turn: number;
  /** Bumped each time a result is shown, so the result screen can play its confetti once. */
  resultN: number;
  setMode: (m: ModeId) => void;
  addPerson: (name: string) => void;
  removePerson: (i: number) => void;
  tap: (person: string, item: string) => void;
  start: () => void;
  setTurn: (t: number) => void;
  finish: () => void;
  reset: () => void;
};

export const useSession = create<Session>((set) => ({
  mode: "food",
  people: ["سارة", "فهد", "نورة", "عبدالله"],
  picks: {},
  turn: 0,
  resultN: 0,
  setMode: (mode) => set({ mode }),
  addPerson: (name) =>
    set((s) => {
      const v = name.trim();
      return v && !s.people.includes(v) ? { people: [...s.people, v] } : s;
    }),
  removePerson: (i) => set((s) => ({ people: s.people.filter((_, j) => j !== i) })),
  tap: (person, item) =>
    set((s) => {
      const mine = { ...(s.picks[person] ?? {}) };
      const n = nextPick(mine[item]);
      if (n) mine[item] = n;
      else delete mine[item];
      return { picks: { ...s.picks, [person]: mine } };
    }),
  start: () => set({ picks: {}, turn: 0 }),
  setTurn: (turn) => set({ turn }),
  finish: () => set((s) => ({ resultN: s.resultN + 1 })),
  reset: () => set({ picks: {}, turn: 0 }),
}));
