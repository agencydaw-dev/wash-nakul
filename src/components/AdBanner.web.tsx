/** Web build: no ads (the native ads SDK isn't available on web). */
export async function initAds(): Promise<void> {}

export function AdBanner() {
  return null;
}

export default AdBanner;
