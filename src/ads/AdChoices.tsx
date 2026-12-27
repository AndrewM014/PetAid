import React from 'react';
import { tell } from '../components/links';
import { Button } from '../components/ui';
import { changeChoices, useAds } from './ads';

/** Shown only where the law lets people change their answer about ads. */
export function AdChoices() {
  const { choices } = useAds();
  if (!choices) return null;
  return (
    <Button
      kind="quiet"
      label="Ad privacy choices"
      onPress={() => changeChoices().catch(() => tell('Could not open your ad choices', 'Check your connection, then try again.'))}
    />
  );
}
