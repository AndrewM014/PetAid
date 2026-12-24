import type { Guide, Pet, Step, Video } from '../types';
import { BIRD_GUIDES } from './birds';
import { DOG_AND_CAT_GUIDES } from './dogsAndCats';
import { FISH_GUIDES, INVERTEBRATE_GUIDES } from './fishAndInvertebrates';
import { HOOFED_GUIDES } from './hoofed';
import { AMPHIBIAN_GUIDES, REPTILE_GUIDES } from './reptilesAndAmphibians';
import { SMALL_MAMMAL_GUIDES } from './smallMammals';

export const GUIDES: Guide[] = [
  ...DOG_AND_CAT_GUIDES,
  ...SMALL_MAMMAL_GUIDES,
  ...BIRD_GUIDES,
  ...REPTILE_GUIDES,
  ...AMPHIBIAN_GUIDES,
  ...FISH_GUIDES,
  ...INVERTEBRATE_GUIDES,
  ...HOOFED_GUIDES,
];

const fits = (item: { kinds?: string[]; only?: string[] }, pet: Pet) =>
  (!item.kinds || item.kinds.includes(pet.kind)) && (!item.only || item.only.includes(pet.id));

export function guidesFor(pet: Pet): Guide[] {
  return GUIDES.filter((guide) => fits(guide, pet));
}

export function findGuide(id: string): Guide | undefined {
  return GUIDES.find((guide) => guide.id === id);
}

export function guideFits(guide: Guide, pet: Pet): boolean {
  return fits(guide, pet);
}

/** The step as it reads for this pet. */
export function stepFor(step: Step, pet: Pet): Step {
  return pet.kind === 'cat' && step.cat ? { ...step, ...step.cat } : step;
}

export function videosFor(guide: Guide, pet: Pet): Video[] {
  return guide.videos.filter((video) => fits(video, pet));
}

export function searchGuides(text: string, pet: Pet): Guide[] {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  return guidesFor(pet).filter((guide) => {
    const haystack = [guide.title, guide.sees, guide.words, ...guide.signs].join(' ').toLowerCase();
    return words.every((word) => haystack.includes(word));
  });
}
