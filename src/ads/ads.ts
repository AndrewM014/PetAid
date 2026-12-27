import { isRunningInExpoGo } from 'expo';
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

type Library = typeof import('react-native-google-mobile-ads');

/** Expo Go does not contain Google's ad code, and loading it there would stop the app. */
export const library: Library | null = isRunningInExpoGo() ? null : (require('react-native-google-mobile-ads') as Library);

/** Clicking real ads in your own app can close the AdMob account, so every build but the store's uses Google's test ads. */
const TEST_ADS = __DEV__ || process.env.EXPO_PUBLIC_TEST_ADS === '1';

export const BANNER = TEST_ADS
  ? library?.TestIds.BANNER ?? ''
  : Platform.select({
      ios: 'ca-app-pub-5391606683736272/5943840511',
      default: 'ca-app-pub-5391606683736272/1102577378',
    });

interface Ads {
  /** Ads may be asked for. */
  ready: boolean;
  /** The law here gives people a way to change their choice later. */
  choices: boolean;
}

let now: Ads = { ready: false, choices: false };
const listeners = new Set<() => void>();
let checking: Promise<boolean> | null = null;
let started = false;

function set(next: Ads) {
  if (next.ready === now.ready && next.choices === now.choices) return;
  now = next;
  listeners.forEach((tell) => tell());
}

/** Starts Google's ad code, but only once the person's choice, or the law where they are, allows it. */
async function refresh() {
  if (!library) return;
  const info = await library.AdsConsent.getConsentInfo();
  const choices = info.privacyOptionsRequirementStatus === library.AdsConsentPrivacyOptionsRequirementStatus.REQUIRED;
  if (info.canRequestAds && !started) {
    const ads = library.default();
    await ads.setRequestConfiguration({ maxAdContentRating: library.MaxAdContentRating.PG });
    await ads.initialize();
    started = true;
  }
  set({ ready: info.canRequestAds && started, choices });
}

/** Asks Google, in silence, which privacy rules apply here. True when it answered. */
export function checkAds(): Promise<boolean> {
  const ads = library;
  if (!ads) return Promise.resolve(false);
  checking ??= (async () => {
    let answered = true;
    try {
      await ads.AdsConsent.requestInfoUpdate();
    } catch {
      // No connection, perhaps. Try again next time, and use the last known choice until then.
      answered = false;
      checking = null;
    }
    // Ads are never worth an error on the screen.
    await refresh().catch(() => {});
    return answered;
  })();
  return checking;
}

/**
 * Shows the consent question where the law needs one. It covers the screen, so only a calm
 * screen may call this, never one on the way to first aid. `stillHere` is asked again after the wait.
 */
export async function askConsent(stillHere: () => boolean) {
  if (!library || !(await checkAds()) || !stillHere()) return;
  try {
    await library.AdsConsent.loadAndShowConsentFormIfRequired();
  } catch {
    // The question comes back the next time.
  }
  await refresh().catch(() => {});
}

export async function changeChoices() {
  if (!library) return;
  await library.AdsConsent.showPrivacyOptionsForm();
  await refresh().catch(() => {});
}

export function useAds(): Ads {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => now,
  );
}
