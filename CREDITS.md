# Credits

## 3D models

| Files | Source | Licence |
|-------|--------|---------|
| The five backgrounds in `assets/viewer/places/` | [Poly Haven](https://polyhaven.com/hdris), from the small copies in [@pmndrs/assets](https://www.npmjs.com/package/@pmndrs/assets) | CC0 1.0 (public domain) |
| The 64 pets in `assets/models/` | [Mint free 3D models](https://mint.gg/free-3d-models), made with Mint's AI model generator | CC0 1.0 (public domain) |
| `assets/models/first-aid-kit.glb` | First aid kit by [Quaternius](https://quaternius.com), recoloured | CC0 1.0 (public domain) |
| `assets/viewer/hand.glb` | Generic hand from [WebXR Input Profiles](https://github.com/immersive-web/webxr-input-profiles), copyright 2019 Amazon | MIT licence |

PetAid made the pets smaller, gave the dog and cat a skeleton, and took the perch stumps off some birds. The `model` field in `src/data/pets.json` is each pet's name on Mint.

The dog and cat move by their skeleton. The other pets are moved by `viewer/life.js`, which bends the model as it is drawn.

The bandages, blanket, water, tank, snake, bee and other props are drawn in code in `viewer/props.js` and `viewer/effects.js`. The app icon and the pictures in the pet picker are renders of the models.

## Software and type

- [three.js](https://threejs.org), MIT licence
- [Atkinson Hyperlegible Next](https://www.brailleinstitute.org/freefont/) by the Braille Institute, SIL Open Font Licence 1.1
- [Material Design Icons](https://pictogrammers.com/library/mdi/), Apache 2.0

## Videos

Videos belong to the channels named beside them. PetAid links to them on YouTube and does not copy them.

## First aid guidance

Each guide lists its sources under Signs. They include the American Red Cross, RVC, PDSA, Blue Cross, Vets Now, ASPCA and the MSD Veterinary Manual.
