import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  doc, getDoc, setDoc, updateDoc, onSnapshot, collection, query, where, increment, serverTimestamp,
  type Firestore, Timestamp,
} from "firebase/firestore";
import type { Item, ModeId } from "@/data/modes";
import { nextPick, type Picks } from "@/logic/score";
import { getDb, getUid } from "@/services/firebase";

export type Spin = { pick: number; j: number; n: number };
export type Room = { code: string; mode: ModeId; host: string; round: number; revealed: boolean; spin: Spin | null; at: number };
export type Vote = { room: string; round: number; picks: Picks; done: boolean; name: string; at: number };
export type Member = { uid: string; name: string; done: boolean; picks: Picks };

const ROOM_TTL = 12 * 60 * 60 * 1000;
const NICK_KEY = "nickname";

/** Firestore TTL field: docs are deleted 30 days after their last activity (see store/privacy.html). */
const expiry = () => Timestamp.fromMillis(Date.now() + 30 * 864e5);
const ms = (t: unknown) => ((t as Timestamp | null)?.toMillis?.() ?? Date.now());
const fail = (msg: string) => new Error(msg);

export const getNickname = async () => (await AsyncStorage.getItem(NICK_KEY).catch(() => null)) ?? "";
export const saveNickname = (n: string) => AsyncStorage.setItem(NICK_KEY, n.trim()).catch(() => {});

async function ready(): Promise<{ db: Firestore; uid: string }> {
  const db = await getDb();
  const uid = await getUid();
  if (!db || !uid) throw fail("ما قدرنا نتصل. تأكد من النت وجرب مرة ثانية");
  return { db, uid };
}

function cleanName(name: string) {
  const n = name.trim().slice(0, 20);
  if (!n) throw fail("اكتب اسمك أول");
  return n;
}

async function writeJoin(db: Firestore, uid: string, code: string, round: number, name: string) {
  await setDoc(doc(db, "votes", uid), { room: code, round, picks: {}, done: false, name, at: serverTimestamp(), expireAt: expiry() });
}

/** Creates a room (reusing a 4-digit code whose room is older than 12h) and joins it. Returns the code. */
export async function createRoom(mode: ModeId, name: string): Promise<string> {
  const nick = cleanName(name);
  const { db, uid } = await ready();
  try {
    for (let i = 0; i < 25; i++) {
      const code = String(Math.floor(1000 + Math.random() * 9000));
      const ref = doc(db, "rooms", code);
      const snap = await getDoc(ref);
      if (snap.exists() && Date.now() - ms(snap.get("at")) < ROOM_TTL) continue;
      await setDoc(ref, { mode, host: uid, round: 1, revealed: false, spin: null, at: serverTimestamp(), expireAt: expiry() });
      await writeJoin(db, uid, code, 1, nick);
      saveNickname(nick);
      return code;
    }
  } catch {
    throw fail("ما قدرنا نسوي الغرفة. جرب مرة ثانية");
  }
  throw fail("كل الأكواد مشغولة الحين، جرب بعد شوي");
}

/** Joins an existing room by code. Throws an Arabic error if the room is missing or expired. */
export async function joinRoom(code: string, name: string): Promise<void> {
  const nick = cleanName(name);
  if (!/^\d{4}$/.test(code)) throw fail("الكود لازم يكون ٤ أرقام");
  const { db, uid } = await ready();
  let snap;
  try {
    snap = await getDoc(doc(db, "rooms", code));
  } catch {
    throw fail("ما قدرنا نتصل. تأكد من النت وجرب مرة ثانية");
  }
  if (!snap.exists() || Date.now() - ms(snap.get("at")) > ROOM_TTL) throw fail("ما لقينا غرفة بهالكود");
  await writeJoin(db, uid, code, Number(snap.get("round")) || 1, nick).catch(() => {
    throw fail("ما قدرنا ندخلك الغرفة. جرب مرة ثانية");
  });
  saveNickname(nick);
}

/** Live room state for `code`: one room listener + one votes listener, cleaned up on unmount. */
export function useRoom(code: string) {
  const [uid, setUid] = useState<string | null>(null);
  const [room, setRoom] = useState<Room | null>(null);
  const [votes, setVotes] = useState<Record<string, Vote>>({});
  const [mine, setMine] = useState<Picks>({});
  const [done, setDoneState] = useState(false);
  const [joined, setJoined] = useState(false);
  const [needsName, setNeedsName] = useState(false);
  const [stale, setStale] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dbRef = useRef<Firestore | null>(null);
  const local = useRef({ picks: {} as Picks, done: false, round: 0 });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inflight = useRef<Promise<void> | null>(null);
  const dirty = useRef(false);
  const staleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const arm = useCallback(() => {
    if (staleTimer.current) clearTimeout(staleTimer.current);
    staleTimer.current = setTimeout(() => setStale(true), 10_000);
  }, []);
  const ok = useCallback(() => {
    if (staleTimer.current) clearTimeout(staleTimer.current);
    staleTimer.current = null;
    setStale(false);
  }, []);

  // Sign in, then join automatically (deep link) or ask for a name.
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const { db, uid } = await ready();
        if (!alive) return;
        dbRef.current = db;
        setUid(uid);
        const v = await getDoc(doc(db, "votes", uid));
        if (!alive) return;
        if (v.exists() && v.get("room") === code) {
          local.current = { picks: v.get("picks") ?? {}, done: !!v.get("done"), round: Number(v.get("round")) || 0 };
          setMine(local.current.picks);
          setDoneState(local.current.done);
          setJoined(true);
          return;
        }
        const nick = await getNickname();
        if (!alive) return;
        if (!nick) return setNeedsName(true);
        await joinRoom(code, nick);
        if (alive) setJoined(true);
      } catch (e) {
        if (alive) setError((e as Error).message);
      }
    })();
    return () => {
      alive = false;
    };
  }, [code]);

  const join = useCallback(
    async (name: string) => {
      setError(null);
      try {
        await joinRoom(code, name);
        setNeedsName(false);
        setJoined(true);
      } catch (e) {
        setError((e as Error).message);
      }
    },
    [code],
  );

  // Subscribe once per room.
  useEffect(() => {
    const db = dbRef.current;
    if (!joined || !db) return;
    arm();
    const offRoom = onSnapshot(
      doc(db, "rooms", code),
      (s) => {
        if (!s.metadata.fromCache) ok();
        if (!s.exists()) return setError("الغرفة ما عادت موجودة");
        const d = s.data({ serverTimestamps: "estimate" });
        setRoom({
          code, mode: d.mode, host: d.host, round: Number(d.round) || 1, revealed: !!d.revealed,
          spin: d.spin ?? null, at: ms(d.at),
        });
      },
      () => setError("انقطع الاتصال بالغرفة"),
    );
    const offVotes = onSnapshot(
      query(collection(db, "votes"), where("room", "==", code)),
      (s) => {
        const next: Record<string, Vote> = {};
        s.forEach((d) => {
          const v = d.data({ serverTimestamps: "estimate" });
          if (Date.now() - ms(v.at) > ROOM_TTL) return;
          next[d.id] = { room: v.room, round: Number(v.round) || 0, picks: v.picks ?? {}, done: !!v.done, name: v.name ?? "", at: ms(v.at) };
        });
        setVotes(next);
      },
      () => setError("انقطع الاتصال بالغرفة"),
    );
    return () => {
      offRoom();
      offVotes();
      if (timer.current) clearTimeout(timer.current);
      if (staleTimer.current) clearTimeout(staleTimer.current);
    };
  }, [joined, code, arm, ok]);

  // Write my vote; only one write in flight, coalescing anything that arrives meanwhile.
  const flush = useCallback((): Promise<void> => {
    const db = dbRef.current;
    if (!db || !uid) return Promise.resolve();
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (inflight.current) {
      dirty.current = true;
      return inflight.current;
    }
    const { picks, done, round } = local.current;
    arm();
    inflight.current = setDoc(doc(db, "votes", uid), { room: code, round, picks, done, at: serverTimestamp(), expireAt: expiry() }, { merge: true })
      .then(ok, () => setError("ما انحفظ اختيارك، تأكد من النت"))
      .finally(() => {
        inflight.current = null;
        if (dirty.current) {
          dirty.current = false;
          return flush();
        }
      });
    return inflight.current;
  }, [uid, code, arm, ok]);

  const schedule = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, 500);
  }, [flush]);

  // New round from anyone: reset my local picks.
  useEffect(() => {
    if (!room) return;
    if (local.current.round !== room.round) {
      const fresh = local.current.round !== 0;
      local.current = fresh ? { picks: {}, done: false, round: room.round } : { ...local.current, round: room.round };
      setMine(local.current.picks);
      setDoneState(local.current.done);
      if (fresh) flush();
    }
  }, [room?.round]); // eslint-disable-line react-hooks/exhaustive-deps

  const setPick = useCallback(
    (item: string) => {
      const picks = { ...local.current.picks };
      const p = nextPick(picks[item]);
      if (p) picks[item] = p;
      else delete picks[item];
      local.current.picks = picks;
      setMine(picks);
      schedule();
    },
    [schedule],
  );

  const setDone = useCallback(
    (d: boolean) => {
      local.current.done = d;
      setDoneState(d);
      flush();
    },
    [flush],
  );

  const updateRoom = useCallback(
    async (data: Record<string, unknown>) => {
      const db = dbRef.current;
      if (!db) return;
      arm();
      try {
        await updateDoc(doc(db, "rooms", code), { ...data, at: serverTimestamp(), expireAt: expiry() });
        ok();
      } catch {
        setError("ما قدرنا نحدّث الغرفة، تأكد من النت");
      }
    },
    [code, arm, ok],
  );

  const reveal = useCallback(async () => {
    local.current.done = true;
    setDoneState(true);
    await flush();
    await updateRoom({ revealed: true });
  }, [flush, updateRoom]);

  const newRound = useCallback(() => updateRoom({ round: increment(1), revealed: false, spin: null }), [updateRoom]);

  const requestSpin = useCallback(
    (items: Item[]) => {
      if (!items.length) return;
      const spin: Spin = { pick: Math.floor(Math.random() * items.length), j: Math.random(), n: (room?.spin?.n ?? 0) + 1 };
      return updateRoom({ spin });
    },
    [room?.spin?.n, updateRoom],
  );

  const leave = useCallback(async () => {
    const db = dbRef.current;
    if (timer.current) clearTimeout(timer.current);
    if (db && uid) await updateDoc(doc(db, "votes", uid), { room: "", at: serverTimestamp(), expireAt: expiry() }).catch(() => {});
  }, [uid]);

  const members: Member[] = useMemo(() => {
    const round = room?.round ?? 0;
    const list = Object.entries(votes).map(([id, v]) => {
      const cur = v.round === round;
      return id === uid
        ? { uid: id, name: v.name, done, picks: mine }
        : { uid: id, name: v.name, done: cur && v.done, picks: cur ? v.picks : {} };
    });
    return list.sort((a, b) => (a.uid === room?.host ? -1 : b.uid === room?.host ? 1 : a.name.localeCompare(b.name)));
  }, [votes, room?.round, room?.host, uid, mine, done]);

  return { room, members, me: uid, mine, done, setPick, setDone, reveal, newRound, requestSpin, leave, stale, error, needsName, join };
}
