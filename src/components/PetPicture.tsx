import React from 'react';
import { Image } from 'react-native';
import { PICTURES } from './petPictures.generated';

/** Small still of a pet's 3D model. The name always stands next to it. */
export function PetPicture({ id, size }: { id: string; size: number }) {
  return (
    <Image
      source={PICTURES[id as keyof typeof PICTURES]}
      style={{ width: size, height: size }}
      resizeMode="contain"
      accessibilityElementsHidden
      importantForAccessibility="no"
      alt=""
    />
  );
}
