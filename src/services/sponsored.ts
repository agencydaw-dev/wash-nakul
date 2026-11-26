import { collection, getDocs, limit, query, where } from "firebase/firestore";
import type { ModeId } from "@/data/modes";
import { getDb } from "@/services/firebase";

export type Sponsored = {
  id: string;
  name: string;
  line: string;
  city: string;
  mapsUrl?: string;
  orderUrl?: string;
  plan: string;
};

const TTL = 10 * 60 * 1000;
const cache = new Map<string, { at: number; data: Sponsored[] }>();

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/**
 * Paid listings for the winning item, from Firestore `sponsored`
 * (`active == true`, `tags array-contains winnerName`). Never throws.
 */
export async function getSponsored(winnerName: string, mode: ModeId): Promise<Sponsored[]> {
  const key = `${mode}:${winnerName}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.data;

  try {
    const db = await getDb();
    if (!db || !winnerName) return [];
    const q = query(
      collection(db, "sponsored"),
      where("active", "==", true),
      where("tags", "array-contains", winnerName),
      limit(2),
    );
    const snap = await getDocs(q);
    const data: Sponsored[] = snap.docs
      .map((d) => {
        const v = d.data();
        return {
          id: d.id,
          name: str(v.name),
          line: str(v.line),
          city: str(v.city),
          mapsUrl: str(v.mapsUrl) || undefined,
          orderUrl: str(v.orderUrl) || undefined,
          plan: str(v.plan) || "basic",
        };
      })
      .filter((s) => s.name);
    cache.set(key, { at: Date.now(), data });
    return data;
  } catch (e) {
    if (__DEV__) console.warn("[sponsored] fetch failed", e);
    return [];
  }
}
