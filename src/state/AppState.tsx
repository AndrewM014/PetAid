import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Species } from '../data/types';

interface Saved {
  species: Species;
  vet: { name: string; phone: string };
  kit: string[];
}

const EMPTY: Saved = { species: 'dog', vet: { name: '', phone: '' }, kit: [] };
const KEY = 'petaid.v2';

interface AppState extends Saved {
  setSpecies: (species: Species) => void;
  setVet: (vet: Saved['vet']) => void;
  toggleKit: (id: string) => void;
}

const Context = createContext<AppState | null>(null);

function read(text: string | null): Saved {
  if (!text) return EMPTY;
  try {
    const value = JSON.parse(text) as Partial<Saved>;
    return {
      species: value.species === 'cat' ? 'cat' : 'dog',
      vet: { name: String(value.vet?.name ?? ''), phone: String(value.vet?.phone ?? '') },
      kit: Array.isArray(value.kit) ? value.kit.map(String) : [],
    };
  } catch {
    return EMPTY;
  }
}

/** Everything stays on the phone. There is no account and no server. */
export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [saved, setSaved] = useState<Saved | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((text) => setSaved(read(text)))
      .catch(() => setSaved(EMPTY));
  }, []);

  useEffect(() => {
    // A failed save only costs a preference, so it must not interrupt anyone.
    if (saved) AsyncStorage.setItem(KEY, JSON.stringify(saved)).catch(() => undefined);
  }, [saved]);

  const change = useCallback((edit: (now: Saved) => Partial<Saved>) => {
    setSaved((now) => (now ? { ...now, ...edit(now) } : now));
  }, []);

  const value = useMemo<AppState | null>(
    () =>
      saved && {
        ...saved,
        setSpecies: (species) => change(() => ({ species })),
        setVet: (vet) => change(() => ({ vet })),
        toggleKit: (id) =>
          change((now) => ({ kit: now.kit.includes(id) ? now.kit.filter((k) => k !== id) : [...now.kit, id] })),
      },
    [saved, change],
  );

  return value ? <Context.Provider value={value}>{children}</Context.Provider> : null;
}

export function useAppState(): AppState {
  const value = useContext(Context);
  if (!value) throw new Error('useAppState needs AppStateProvider');
  return value;
}
