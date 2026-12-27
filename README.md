# PetAid

First aid for 64 kinds of pet, one step at a time, on 3D models. Built with Expo (React Native) for Android, iOS and the web.

- **64 pets in ten care groups:** dogs, cats, small mammals, pet birds, poultry, reptiles, amphibians, fish, spiders and other invertebrates, horses and farm pets.
- **62 guides.** Each group has its own, because what helps a dog can harm a bird.
- **A 3D scene for every step**, on a model of the chosen pet. Drag to turn, pinch to zoom.
- **YouTube videos** for nearly every guide.
- **Tools:** a CPR beat that counts 30 pushes and 2 breaths, and a timer for seizures, cooling and rinsing.
- **Call vet** on every step, using the number saved on the phone, plus pet poison lines.
- **First aid kit** checklist for the chosen pet.
- **Help page** with common questions, the disclaimer, contact, privacy and credits.

Guides and 3D models work with no connection. Videos, ads, the map search and source links need one. The app has no account and no server. Google AdMob shows ads on the kit page and at the end of the first page, never in a guide or on the vet page.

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
| `src/data/pets.json` | Every pet, its care group and the marks on its 3D model |
| `src/data/guides/` | Every guide: steps, warnings, scenes, videos and sources |
| `src/data/help.ts` | Poison lines and the kit list |
| `src/data/about.ts` | Questions, disclaimer, contact and credits on the help page. Run `npm run build:support` after a change |
| `src/screens/`, `src/components/` | The app |
| `src/ads/` | The AdMob banner and the consent question. The web version has neither |
| `src/theme/theme.ts` | Colours (light and dark), type and spacing |
| `src/viewer/` | Shows the 3D page in a WebView, or an iframe on the web |
| `viewer/` | The 3D page itself, in three.js |
| `assets/models/` | One small 3D model per pet, and the first aid kit |
| `assets/pets/` | The pictures in the pet picker |
| `store/` | Google Play listing text, the privacy policy and the public help page |

### Change a guide

Edit the group's file in `src/data/guides/`. Each step names its scene: a pose, a camera view, effects and labels. The type checker rejects names that do not exist. `kinds` lists the care groups a guide is for, and `only` limits it to certain pets. A step can carry `cat` overrides where cats need different care.

### Change the 3D scenes

Edit `viewer/`, then run `npm run build:viewer`. It packs three.js into `src/viewer/viewerHtml.generated.ts`, so the app never loads it from the network. Commit the result.

### Add a pet

1. Add it to `src/data/pets.json`. The marks (`eye`, `nose`, `body` and so on) are `[height, forward]` on the original model.
2. Run `npm run build:models <folder with the original .glb files> <pet id>`, then `npm run build:viewer`.
3. Run `npm run build:pictures` for the pet picker.

Only the dog and cat have a skeleton (`scripts/rig-models.py`), so only they can lie on their side. `viewer/life.js` moves the others: check how a new pet looks round, and add a line for it there if its neck bends in the wrong place.

## Credits

See [CREDITS.md](CREDITS.md).
