# PetAid — APK & iOS Build Instructions

## Prerequisites

1. **Expo account** — Create free at https://expo.dev/signup
2. **EAS CLI** — Install globally:
   ```bash
   npm install -g eas-cli
   ```
3. **Login to EAS:**
   ```bash
   eas login
   ```

---

## Build Android APK (for testing/sideloading)

```bash
cd PetAid
eas build --platform android --profile preview
```

- This builds a `.apk` file (not AAB) — directly installable on Android
- Build runs on Expo's cloud servers (~10–15 minutes)
- You get a download link when done
- **No Android Studio required**

### Install APK on Android device
1. Download the `.apk` from the EAS build link
2. On your Android phone: Settings → Security → Allow Unknown Sources
3. Open the downloaded `.apk` file to install
4. Done! PetAid will appear in your app drawer

---

## Build Production Android (Google Play AAB)

```bash
eas build --platform android --profile production
```

- Produces an `.aab` (Android App Bundle) for Google Play Store submission
- Requires a Google Play Developer account ($25 one-time fee)

---

## Build iOS (TestFlight)

```bash
eas build --platform ios --profile preview
```

**Requirements:**
- Apple Developer account ($99/year) at https://developer.apple.com
- During `eas build`, you'll be prompted to log in with your Apple ID
- EAS handles code signing automatically

### Install on iOS via TestFlight
1. Complete the EAS build
2. Run: `eas submit --platform ios`
3. In App Store Connect, go to TestFlight
4. Add your Apple ID as an internal tester
5. Download **TestFlight** app on your iPhone
6. Accept the invitation and install PetAid

---

## Run Locally (Expo Go — fastest testing)

No build needed. Just:
```bash
cd PetAid
npm install
npx expo start
```
Scan the QR code with **Expo Go** (free app on App Store / Play Store).

---

## Quick Reference

| Command | Result |
|---------|--------|
| `npx expo start` | Live preview via Expo Go |
| `eas build --platform android --profile preview` | APK download link |
| `eas build --platform android --profile production` | Google Play AAB |
| `eas build --platform ios --profile preview` | TestFlight IPA |
| `eas submit --platform ios` | Submit to TestFlight |

---

## Update EAS Project ID

Before building, link to your Expo project:
```bash
eas init
```
This updates the `projectId` in `app.json` automatically.
