/** AdMob is for phone apps only, so the web version has no ads and asks nothing. */
export const checkAds = async () => false;
export const askConsent = async (_stillHere: () => boolean) => {};
export const changeChoices = async () => {};
export const useAds = () => ({ ready: false, choices: false });
