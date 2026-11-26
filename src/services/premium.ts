import { Platform } from "react-native";
import { create } from "zustand";
import type { CustomerInfo, PurchasesOfferings, PurchasesPackage } from "react-native-purchases";
import { config } from "@/config";

/**
 * Premium (RevenueCat). The native module is required lazily and only off-web,
 * so web builds never touch it. Without a key the store stays "free" and the
 * paywall shows its disabled state.
 */
type PremiumState = {
  isPremium: boolean;
  loading: boolean;
  offerings: PurchasesOfferings | null;
  customerInfo: CustomerInfo | null;
  /** True once Purchases.configure() ran successfully. */
  ready: boolean;
};

const usePremiumStore = create<PremiumState>(() => ({
  isPremium: false,
  loading: false,
  offerings: null,
  customerInfo: null,
  ready: false,
}));

type PurchasesModule = typeof import("react-native-purchases");

let mod: PurchasesModule | null = null;
function purchases(): PurchasesModule["default"] | null {
  if (Platform.OS === "web") return null;
  if (!mod) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      mod = require("react-native-purchases") as PurchasesModule;
    } catch {
      return null;
    }
  }
  return mod.default;
}

const platformKey = () =>
  Platform.OS === "ios" ? config.revenuecat.iosKey : Platform.OS === "android" ? config.revenuecat.androidKey : "";

function applyCustomerInfo(info: CustomerInfo) {
  usePremiumStore.setState({
    customerInfo: info,
    isPremium: !!info.entitlements.active[config.revenuecat.entitlement],
  });
}

let started = false;

export async function initPremium(): Promise<void> {
  if (started) return;
  started = true;
  const key = platformKey();
  const P = purchases();
  if (!P || !key) return;

  usePremiumStore.setState({ loading: true });
  try {
    if (__DEV__ && mod) P.setLogLevel(mod.LOG_LEVEL.WARN).catch(() => {});
    P.configure({ apiKey: key });
    usePremiumStore.setState({ ready: true });
    P.addCustomerInfoUpdateListener(applyCustomerInfo);

    const [info, offerings] = await Promise.allSettled([P.getCustomerInfo(), P.getOfferings()]);
    if (info.status === "fulfilled") applyCustomerInfo(info.value);
    if (offerings.status === "fulfilled") usePremiumStore.setState({ offerings: offerings.value });
  } catch (e) {
    if (__DEV__) console.warn("[premium] init failed", e);
  } finally {
    usePremiumStore.setState({ loading: false });
  }
}

function isCancel(e: unknown): boolean {
  const err = e as { userCancelled?: boolean | null; code?: string } | null;
  if (!err) return false;
  if (err.userCancelled) return true;
  const cancelCode = mod?.PURCHASES_ERROR_CODE?.PURCHASE_CANCELLED_ERROR;
  return !!cancelCode && err.code === cancelCode;
}

/** Resolves true when the user ends up premium, false when they cancelled. Throws an Arabic message otherwise. */
async function purchase(pkg: PurchasesPackage): Promise<boolean> {
  const P = purchases();
  if (!P || !usePremiumStore.getState().ready) throw new Error("الشراء غير متاح الحين، جرّب بعدين");
  usePremiumStore.setState({ loading: true });
  try {
    const { customerInfo } = await P.purchasePackage(pkg);
    applyCustomerInfo(customerInfo);
    return usePremiumStore.getState().isPremium;
  } catch (e) {
    if (isCancel(e)) return false;
    throw new Error("ما تمت عملية الشراء، تأكد من اتصالك وجرّب مرة ثانية");
  } finally {
    usePremiumStore.setState({ loading: false });
  }
}

/** Resolves true when an active entitlement was restored. */
async function restore(): Promise<boolean> {
  const P = purchases();
  if (!P || !usePremiumStore.getState().ready) throw new Error("الاسترجاع غير متاح الحين، جرّب بعدين");
  usePremiumStore.setState({ loading: true });
  try {
    const info = await P.restorePurchases();
    applyCustomerInfo(info);
    return usePremiumStore.getState().isPremium;
  } catch {
    throw new Error("ما قدرنا نسترجع مشترياتك، جرّب مرة ثانية");
  } finally {
    usePremiumStore.setState({ loading: false });
  }
}

/** Packages of the current offering, best value first-friendly order: annual, monthly, lifetime, rest. */
function sortPackages(offerings: PurchasesOfferings | null): PurchasesPackage[] {
  const list = offerings?.current?.availablePackages ?? [];
  const rank: Record<string, number> = { ANNUAL: 0, MONTHLY: 1, LIFETIME: 2 };
  return [...list].sort((a, b) => (rank[a.packageType] ?? 9) - (rank[b.packageType] ?? 9));
}

export function usePremium() {
  const isPremium = usePremiumStore((s) => s.isPremium);
  const loading = usePremiumStore((s) => s.loading);
  const offerings = usePremiumStore((s) => s.offerings);
  return {
    isPremium,
    loading,
    offerings,
    packages: sortPackages(offerings),
    purchase,
    restore,
  };
}

/** Dev-only toggle for testing locked modes and ad hiding. No-op in production. */
export function setDevPremium(on: boolean) {
  if (!__DEV__) return;
  usePremiumStore.setState({ isPremium: on });
}

export type { PurchasesPackage };
