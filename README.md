# 🐾 PetAid — Pet First Aid & Services App

A cross-platform mobile app (iOS & Android) built with **Expo / React Native** that helps pet owners handle emergencies, find vets, order food, and book pet sitters.

---

## Features

### 🩺 First Aid Guides (10 guides with step-by-step visual instructions)
- Accidental Poisoning
- Snake Bites
- Choking
- Cuts & Wounds
- Burns & Scalds
- Heatstroke
- Broken Bones (Fractures)
- Insect Stings & Bites
- Eye Injuries
- Near-Drowning

Each guide includes:
- Severity rating (Critical / Urgent / Moderate)
- Affected animal types
- Symptom checklist
- Step-by-step illustrated instructions (Do / Don't)
- After-care advice
- Prevention tips

### 🛒 Pet Food Marketplace (In-app purchase)
- 6 global stores (Chewy, Petco, Pets at Home, Zooplus, PetStock, Pet's Planet)
- 7 popular products across dogs & cats
- Cart and checkout flow

### 🏥 Vet Contacts (In-app purchase)
- 7 verified vet contacts across USA, UK, Australia, Spain, India, Japan, Kenya
- Emergency 24/7 filter
- Unlock contact details per vet

### 🐾 Pet Sitting (In-app purchase)
- 6 verified sitters across UK, USA, France, India, Sweden, Germany
- Filter by service type and pet type
- Booking request flow with confirmation

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| Expo SDK 51 | Cross-platform framework |
| React Native | UI layer |
| React Navigation v6 | Tab + Stack navigation |
| TypeScript | Type safety |
| EAS Build | APK & IPA generation |

---

## Getting Started

### Prerequisites
- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- EAS CLI (`npm install -g eas-cli`) for builds

### Install & Run

```bash
git clone https://github.com/AndrewM014/PetAid.git
cd PetAid
npm install
npx expo start
```

Scan the QR code with the **Expo Go** app on your phone.

### Build APK (Android)

```bash
npm install -g eas-cli
eas login          # Log in with your Expo account
eas build --platform android --profile preview
```

This builds a `.apk` file hosted on Expo's servers — download link provided after build.

### Build for iOS (TestFlight)

```bash
eas build --platform ios --profile preview
```

Requires an Apple Developer account ($99/year). Submit to TestFlight via `eas submit`.

---

## Project Structure

```
PetAid/
├── App.tsx                        # Root entry point
├── app.json                       # Expo config
├── eas.json                       # EAS build profiles
├── src/
│   ├── navigation/
│   │   └── AppNavigator.tsx       # Tab + Stack navigation
│   ├── screens/
│   │   ├── HomeScreen.tsx         # Dashboard
│   │   ├── FirstAidListScreen.tsx # Guide list with search/filter
│   │   ├── FirstAidDetailScreen.tsx # Detailed guide with steps
│   │   ├── MarketplaceScreen.tsx  # Pet food store
│   │   ├── VetContactsScreen.tsx  # Vet directory
│   │   ├── PetSittingScreen.tsx   # Pet sitter bookings
│   │   └── ProfileScreen.tsx      # User profile & settings
│   ├── components/
│   │   ├── SeverityBadge.tsx      # Critical/Urgent/Moderate badge
│   │   ├── StarRating.tsx         # Rating display
│   │   └── PurchaseModal.tsx      # In-app purchase sheet
│   ├── data/
│   │   ├── firstAidData.ts        # 10 complete first aid guides
│   │   ├── storeData.ts           # 6 stores + 7 products
│   │   ├── vetsData.ts            # 7 vet contacts
│   │   └── petSittingData.ts      # 6 pet sitters
│   └── theme/
│       └── colors.ts              # Design system colors
```

---

## In-App Purchases

| Feature | Type | Price |
|---------|------|-------|
| Pet Food Ordering | One-time (per order) | Varies by product |
| Vet Contact Unlock | One-time (per vet) | $0.99 |
| Pet Sitter Booking | One-time (per booking) | Sitter's daily rate |
| PetAid Premium | Monthly subscription | From $4.99/month |

---

## Disclaimer

PetAid's first aid guides are for **reference only** and do not replace professional veterinary care. Always consult a licensed veterinarian for medical advice.

---

## License

MIT © 2024 AndrewM014
