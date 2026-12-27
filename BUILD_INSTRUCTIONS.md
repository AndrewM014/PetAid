# Build PetAid

You need Node 20.19.4 or newer.

## Try it

```bash
npm install
npx expo start      # scan the code with Expo Go, or press w for the web
```

## Android release

You also need JDK 17 and the Android SDK (platform 36, NDK 27.1), with `ANDROID_HOME` set.

### 1. Set the upload key (once)

Google Play only accepts updates signed with the same upload key as the first release. Keep the key and its passwords out of this repository, and keep a copy somewhere safe.

Put these lines in `~/.gradle/gradle.properties`:

```
PETAID_UPLOAD_STORE_FILE=/full/path/to/petaid-upload.jks
PETAID_UPLOAD_STORE_PASSWORD=...
PETAID_UPLOAD_KEY_ALIAS=petaid-upload
PETAID_UPLOAD_KEY_PASSWORD=...
```

To make a new key:

```bash
keytool -genkeypair -keystore petaid-upload.jks -alias petaid-upload -keyalg RSA -keysize 4096 -validity 10950
```

### 2. Raise the version

In `app.json`, raise `android.versionCode` by at least one for every upload. `version` is the number people see.

### 3. Build

```bash
npm run build:android
```

| File | Use |
|------|-----|
| `android/app/build/outputs/bundle/release/app-release.aab` | Upload to Google Play |
| `android/app/build/outputs/apk/release/app-release.apk` | Install on a phone to test |

`android/` is made from `app.json` each time, so do not edit it. `plugins/withPlayRelease.js` adds the signing setup and the code shrinking. Without the four lines above, the build stops, because Google Play rejects a bundle without the upload key.

### 4. Check it on a phone

Code shrinking and Android's own buttons only show in a release build on Android. Install the APK, then open a guide, turn the model, change the pet, save a vet's number and tap Call vet. Try it with the three-button bar too.

### 5. Publish

The listing text and form answers are in [store/listing.md](store/listing.md), and the privacy policy is in [store/privacy.md](store/privacy.md).

A personal Play Console account made after 13 November 2023 must first run a closed test with at least 12 testers for 14 days in a row ([Google's rule](https://support.google.com/googleplay/android-developer/answer/14151465)).

## iPhone and iPad

You need a Mac with Xcode 26 and CocoaPods.

```bash
npx expo prebuild -p ios --clean
npx expo run:ios --configuration Release            # the simulator, no account needed
npx expo run:ios --configuration Release --device   # your own iPhone, with a free Apple ID in Xcode
```

TestFlight and the App Store need a paid [Apple Developer account](https://developer.apple.com/programs/). With one, open `ios/PetAid.xcworkspace`, choose your team under Signing, then Product > Archive. Raise `ios.buildNumber` in `app.json` for every upload.

`ios/` is made from `app.json` each time, so do not edit it.

## Ads

The AdMob app IDs are in `app.json`, and the banner IDs in `src/ads/ads.ts`. They are not secrets. `npx expo start` uses Google's test ads, and so does a build made with `EXPO_PUBLIC_TEST_ADS=1` set.

**Never tap a real ad in your own app.** Google can close the AdMob account for it. On your own phone, use a test build, or add the phone in AdMob under Settings > Test devices.

Ads show only when Google's consent code allows them, which needs a published European regulations message for PetAid in AdMob, under Privacy & messaging. That message needs the web address of the privacy policy. Once the app is in a store, link the store page in AdMob under App settings, because Google limits ads until it has reviewed the app.

`react-native-google-mobile-ads` stays at 16.3.4 while the app is on React Native 0.83 (Kotlin 2.1). Versions 16.4 to 17.0 do not compile with it, and later ones need React Native 0.86.

Expo Go has no ads, because it does not contain Google's ad code.

## Automatic checks

`.github/workflows/mobile.yml` builds both apps for every pull request, opens them on a simulated iPhone and Android phone, and keeps the pictures (`.maestro/tour.yaml`). It holds no keys and sends nothing to a store.

## Change the 3D

The 3D page is `viewer/`. Run `npm run build:viewer` after a change. `viewer/life.js` says how each kind of pet moves, `viewer/effects.js` has the treatments, and `viewer/hand.js` the hands.

## Build with Expo's servers instead

```bash
npm install -g eas-cli
eas login
eas init
eas build -p android --profile production   # AAB for Google Play
eas build -p android --profile preview      # APK
eas build -p ios --profile production       # needs an Apple Developer account
```

Expo signs with a key it keeps for you. To keep updating an app that you first published with your own key, run `eas credentials` and give it that key.
