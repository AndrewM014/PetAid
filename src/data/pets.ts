import type { IconName, Kind, Pet, Place } from './types';
import list from './pets.json';

export const PETS: Pet[] = list.map(({ id, name, kind }) => ({ id, name, kind: kind as Kind }));

export function findPet(id: string): Pet {
  return PETS.find((pet) => pet.id === id) ?? PETS[0];
}

/** Groups in the picker, in the order people look for them. */
export const PET_GROUPS: { title: string; icon: IconName; kinds: Kind[] }[] = [
  { title: 'Dogs and cats', icon: 'paw', kinds: ['dog', 'cat'] },
  { title: 'Small mammals', icon: 'rabbit', kinds: ['small'] },
  { title: 'Pet birds', icon: 'bird', kinds: ['bird'] },
  { title: 'Poultry', icon: 'egg', kinds: ['poultry'] },
  { title: 'Reptiles', icon: 'snake', kinds: ['reptile'] },
  { title: 'Frogs, newts and axolotls', icon: 'water', kinds: ['amphibian'] },
  { title: 'Fish', icon: 'fish', kinds: ['fish'] },
  { title: 'Spiders, crabs and snails', icon: 'spider', kinds: ['invertebrate'] },
  { title: 'Horses and farm pets', icon: 'horse', kinds: ['hoofed'] },
];

/** Other names people search for. */
const ALSO: Record<string, string> = {
  dog: 'puppy', cat: 'kitten', rabbit: 'bunny', 'guinea-pig': 'cavy', budgie: 'parakeet budgerigar', 'african-grey': 'parrot',
  cockatoo: 'parrot', macaw: 'parrot', amazon: 'parrot', conure: 'parrot', lorikeet: 'parrot', lovebird: 'parrot', cockatiel: 'parrot',
  chicken: 'hen rooster', 'bearded-dragon': 'lizard', 'leopard-gecko': 'lizard', 'tokay-gecko': 'lizard', anole: 'lizard',
  iguana: 'lizard', 'corn-snake': 'snake', 'ball-python': 'royal python snake', boa: 'snake', turtle: 'terrapin red-eared slider',
  axolotl: 'salamander', betta: 'siamese fighting fish', koi: 'carp', tarantula: 'spider', 'hermit-crab': 'crab', 'land-snail': 'snail giant african',
  mantis: 'insect', horse: 'mare foal', pony: 'shetland', donkey: 'mule', pig: 'pot-bellied', goat: 'pygmy kid', sheep: 'lamb', mouse: 'mice',
};

export function searchPets(text: string): Pet[] {
  const wanted = text.trim().toLowerCase();
  if (!wanted) return PETS;
  return PETS.filter((pet) => `${pet.name} ${ALSO[pet.id] ?? ''} ${pet.kind}`.toLowerCase().includes(wanted));
}

type Spot = { at: Place; label: string; id: string; below?: boolean };

/** Places on the pet that open the guide people usually need there. */
const BODY_MAP: Record<Kind, Spot[]> = {
  dog: [
    { at: 'mouth', label: 'Choking', id: 'choking', below: true },
    { at: 'eye', label: 'Eye', id: 'eye-injury' },
    { at: 'shoulders', label: 'Not breathing', id: 'cpr' },
    { at: 'bellySide', label: 'Belly', id: 'bloat' },
    { at: 'paw', label: 'Bleeding', id: 'bleeding', below: true },
  ],
  cat: [
    { at: 'mouth', label: 'Choking', id: 'choking', below: true },
    { at: 'eye', label: 'Eye', id: 'eye-injury' },
    { at: 'shoulders', label: 'Not breathing', id: 'cpr' },
    { at: 'flank', label: 'Burn', id: 'burns' },
    { at: 'paw', label: 'Bleeding', id: 'bleeding' },
  ],
  small: [
    { at: 'mouth', label: 'Not eating', id: 'small-not-eating', below: true },
    { at: 'mouth', label: 'Low sugar', id: 'ferret-low-sugar', below: true },
    { at: 'back', label: 'Breathing', id: 'small-breathing' },
    { at: 'leg', label: 'Broken leg', id: 'small-fall', below: true },
  ],
  bird: [
    { at: 'mouth', label: 'Breathing', id: 'bird-fumes' },
    { at: 'back', label: 'Wing or leg', id: 'bird-fracture' },
    { at: 'paw', label: 'Bleeding', id: 'bird-bleeding', below: true },
  ],
  poultry: [
    { at: 'back', label: 'Wing or leg', id: 'bird-fracture' },
    { at: 'bellySide', label: 'Egg stuck', id: 'bird-egg' },
    { at: 'paw', label: 'Bleeding', id: 'bird-bleeding', below: true },
  ],
  reptile: [
    { at: 'back', label: 'Cracked shell', id: 'reptile-shell' },
    { at: 'mouth', label: 'Too hot', id: 'reptile-hot' },
    { at: 'flank', label: 'Burn', id: 'reptile-burn', below: true },
  ],
  amphibian: [
    { at: 'back', label: 'Dried out', id: 'amphibian-dry' },
    { at: 'leg', label: 'Wound', id: 'amphibian-injury', below: true },
  ],
  fish: [
    { at: 'mouth', label: 'Gasping', id: 'fish-gasping' },
    { at: 'flank', label: 'Spots', id: 'fish-sick', below: true },
  ],
  invertebrate: [
    { at: 'back', label: 'Broken shell', id: 'snail-shell' },
    { at: 'leg', label: 'Leaking', id: 'tarantula-leak', below: true },
    { at: 'mouth', label: 'Dried out', id: 'invert-dry' },
  ],
  hoofed: [
    { at: 'neck', label: 'Choke', id: 'equine-choke' },
    { at: 'bellySide', label: 'Colic', id: 'equine-colic' },
    { at: 'bellySide', label: 'Bloat', id: 'hoofed-bloat' },
    { at: 'nose', label: 'Too hot', id: 'hoofed-heat' },
    { at: 'leg', label: 'Wound', id: 'hoofed-wound', below: true },
  ],
};

export function bodyMap(pet: Pet, guideIds: string[]): Spot[] {
  return BODY_MAP[pet.kind].filter((spot) => guideIds.includes(spot.id));
}
