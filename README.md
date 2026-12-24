# PetAid

First aid for dogs and cats, one step at a time, on 3D models. Built with Expo (React Native) for Android, iOS and the web.

- **14 guides:** not breathing, choking, heatstroke, poisoning, bleeding, seizure, bloat (dogs), drowning, snake bite, burns, broken bone, eye injury, stings, and a check of breathing, pulse and gums.
- **A 3D scene for every step**, for both dog and cat. Drag to turn, pinch to zoom.
- **YouTube videos** in every guide.
- **Tools:** a CPR beat that counts 30 pushes and 2 breaths, and a timer for seizures, cooling and rinsing.
- **Call vet** on every step, using the number saved on the phone, plus pet poison lines.
- **First aid kit** checklist.

Guides and 3D models work with no connection. Videos, the map search and source links need one. The app has no account, no server and no tracking.

> PetAid gives first aid until a vet can help. It does not replace a vet. Have a veterinary professional check the guides before you publish the app.

## Run it

```bash
npm install
npx expo start        # scan the code with Expo Go, or press w for the web
npm run typecheck
```

See [BUILD_INSTRUCTIONS.md](BUILD_INSTRUCTIONS.md) for store builds.

## Where things are

| Path | What it holds |
|------|---------------|
| `src/data/guides.ts` | Every guide: steps, warnings, scenes, videos and sources |
| `src/data/help.ts` | Poison lines and the kit list |
| `src/screens/`, `src/components/` | The app |
| `src/theme/theme.ts` | Colours (light and dark), type and spacing |
| `src/viewer/` | Shows the 3D page in a WebView, or an iframe on the web |
| `viewer/` | The 3D page itself, in three.js |
| `assets/models/` | The dog, cat and first aid kit |

### Change a guide

Edit `src/data/guides.ts`. Each step names its scene: a pose, a camera view, effects and labels. The type checker rejects names that do not exist. A step can carry `cat` overrides where cats need different care.

### Change the 3D scenes

Edit `viewer/`, then run `npm run build:viewer`. It packs three.js and the models into `src/viewer/viewerHtml.generated.ts`, so the app never loads them from the network. Commit the result.

`npm run build:models <folder>` remakes `dog.glb` and `cat.glb` from the original `ShibaInu.gltf` and `Fox.gltf`.

## Credits

See [CREDITS.md](CREDITS.md).
