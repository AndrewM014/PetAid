import type { ComponentProps } from 'react';
import type MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

/** Animals that get the same first aid. */
export type Kind =
  | 'dog' | 'cat' | 'small' | 'bird' | 'poultry' | 'reptile' | 'amphibian' | 'fish' | 'invertebrate' | 'hoofed';

export interface Pet {
  id: string;
  name: string;
  kind: Kind;
}

/** How fast the owner has to act. */
export type Level = 'emergency' | 'urgent' | 'watch';

/** A spot on the 3D model that a label can point to. See viewer/animal.js. */
export type Place =
  | 'chest' | 'heart' | 'flank' | 'belly' | 'bellySide' | 'shoulders' | 'underRibs' | 'neck'
  | 'nose' | 'mouth' | 'muzzle' | 'eye' | 'leg' | 'paw' | 'hindLeg' | 'thigh' | 'back';

/** Something shown or animated in the 3D scene. See viewer/effects.js. */
export type Effect =
  | 'compress' | 'ribPush' | 'breaths' | 'breathing' | 'still' | 'panting' | 'tremble' | 'bloat' | 'swelling'
  | 'thrust' | 'backBlow' | 'torch' | 'pad' | 'bleeding' | 'wrap' | 'water' | 'soak' | 'airflow'
  | 'pool' | 'bowl' | 'blanket' | 'board' | 'carrier' | 'towel' | 'cushions' | 'cone' | 'snake'
  | 'bite' | 'bee' | 'card' | 'coldPack' | 'toxins' | 'phone' | 'fingers' | 'eyeCover' | 'burn'
  | 'dressing' | 'glow' | 'tank' | 'bubbles' | 'testKit' | 'freshWater' | 'lamp' | 'thermometer' | 'mist' | 'dish'
  | 'cupped' | 'food' | 'no' | 'rope' | 'brush';

export interface SceneSpec {
  /** Only the dog and cat models can lie on their side. */
  pose: 'stand' | 'side';
  view?: 'full' | 'head' | 'chest' | 'leg' | 'belly' | 'hind' | 'wide';
  /** Camera angle around the pet in degrees, when the view's own is wrong. */
  turn?: number;
  effects?: Effect[];
  /** `id` makes a label tappable. */
  marks?: { at: Place; label: string; below?: boolean; out?: number; id?: string }[];
  options?: { at?: Place; glowAt?: Place; glowOut?: number; swellAt?: Place; bpm?: number; deep?: number; level?: number; cloudy?: boolean; /** A pet with nothing wrong: a dog wags its tail. */ happy?: boolean };
}

export interface Step {
  title: string;
  body: string;
  dos?: string[];
  donts?: string[];
  scene: SceneSpec;
  /** An aid shown with the step: a compression beat, or a stopwatch. */
  tool?: 'beat' | 'stopwatch';
  /** A moment on the stopwatch that matters. */
  goal?: { seconds: number; label: string };
  /** Wording or scene that differs for cats. */
  cat?: Partial<Omit<Step, 'cat'>>;
}

export interface Video {
  id: string;
  title: string;
  channel: string;
  seconds: number;
  kinds?: Kind[];
  only?: string[];
}

export interface Source {
  name: string;
  url: string;
}

export interface Guide {
  id: string;
  title: string;
  /** What the owner sees, in their words. */
  sees: string;
  icon: IconName;
  level: Level;
  kinds: Kind[];
  /** Pet ids, when the guide does not fit the whole kind. */
  only?: string[];
  /** One line on when to phone. */
  call: string;
  /** Extra search words. */
  words: string;
  signs: string[];
  steps: Step[];
  after: string[];
  prevent: string[];
  videos: Video[];
  sources: Source[];
}
