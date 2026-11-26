import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApps, initializeApp, type FirebaseApp } from "firebase/app";
import * as FirebaseAuth from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { config, hasFirebase } from "@/config";

let app: FirebaseApp | null = null;
let auth: FirebaseAuth.Auth | null = null;
let uidPromise: Promise<string | null> | null = null;

function ensureApp(): FirebaseApp | null {
  if (!hasFirebase()) return null;
  if (app) return app;
  app = getApps()[0] ?? initializeApp(config.firebase);
  return app;
}

function ensureAuth(): FirebaseAuth.Auth | null {
  const a = ensureApp();
  if (!a) return null;
  if (auth) return auth;
  if (Platform.OS === "web") {
    auth = FirebaseAuth.getAuth(a);
  } else {
    // `getReactNativePersistence` ships in the react-native build of firebase/auth (v13) but is
    // missing from the public typings, so read it loosely and fall back to memory persistence.
    const rnPersistence = (FirebaseAuth as unknown as {
      getReactNativePersistence?: (s: typeof AsyncStorage) => FirebaseAuth.Persistence;
    }).getReactNativePersistence;
    try {
      auth = FirebaseAuth.initializeAuth(a, {
        persistence: rnPersistence ? rnPersistence(AsyncStorage) : FirebaseAuth.inMemoryPersistence,
      });
    } catch {
      auth = FirebaseAuth.getAuth(a); // already initialized (fast refresh)
    }
  }
  return auth;
}

/** Signed-in anonymous uid, or null when Firebase isn't configured / sign-in fails. */
export function getUid(): Promise<string | null> {
  const a = ensureAuth();
  if (!a) return Promise.resolve(null);
  if (a.currentUser) return Promise.resolve(a.currentUser.uid);
  if (!uidPromise) {
    uidPromise = (async () => {
      await a.authStateReady();
      if (a.currentUser) return a.currentUser.uid;
      const cred = await FirebaseAuth.signInAnonymously(a);
      return cred.user.uid;
    })().catch(() => {
      uidPromise = null;
      return null;
    });
  }
  return uidPromise;
}

/** Firestore instance after anonymous sign-in, or null when Firebase isn't configured. */
export async function getDb(): Promise<Firestore | null> {
  const a = ensureApp();
  if (!a) return null;
  await getUid();
  return getFirestore(a);
}
