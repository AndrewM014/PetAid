import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { tell } from '../components/links';
import { PETS } from '../data/pets';

/** How many pets stay one tap away on the first screen. */
const SHORTLIST = 4;

interface Saved {
  /** The pet on show now. */
  petId: string;
  /** Pets chosen lately. */
  shortlist: string[];
  vet: { name: string; phone: string };
  kit: string[];
}

const EMPTY: Saved = { petId: 'dog', shortlist: ['dog', 'cat'], vet: { name: '', phone: '' }, kit: [] };
const KEY = 'petaid.v2';

interface AppState extends Saved {
  setPet: (id: string) => void;
  setVet: (vet: Saved['vet']) => void;
  toggleKit: (id: string) => void;
}

const Context = createContext<AppState | null>(null);

function read(text: string | null): Saved {
  if (!text) return EMPTY;
  try {
    const value = JSON.parse(text) as Partial<Saved> & { species?: string };
    const known = (id: unknown): id is string => PETS.some((pet) => pet.id === id);
    // Version 2.0 kept only `species`, a dog or a cat.
    const petId = [value.petId, value.species].find(known) ?? EMPTY.petId;
    const shortlist = Array.isArray(value.shortlist) ? value.shortlist.filter(known).slice(0, SHORTLIST) : EMPTY.shortlist;
    return {
      petId,
      shortlist: shortlist.includes(petId) ? shortlist : [petId, ...shortlist].slice(0, SHORTLIST),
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
  const changed = useRef(false);
  const warned = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((text) => setSaved(read(text)))
      .catch(() => setSaved(EMPTY));
  }, []);

  useEffect(() => {
    // Nothing to save until someone changes something. If reading failed, saving now would wipe the vet's number.
    if (!saved || !changed.current) return;
    AsyncStorage.setItem(KEY, JSON.stringify(saved)).catch(() => {
      if (!warned.current) tell('Could not save', 'Your vet, pets and kit will be forgotten when you close PetAid. Free some space on this phone, then try again.');
      warned.current = true;
    });
  }, [saved]);

  const change = useCallback((edit: (now: Saved) => Partial<Saved>) => {
    changed.current = true;
    setSaved((now) => (now ? { ...now, ...edit(now) } : now));
  }, []);

  const value = useMemo<AppState | null>(
    () =>
      saved && {
        ...saved,
        setPet: (petId) =>
          change((now) => ({
            petId,
            shortlist: now.shortlist.includes(petId) ? now.shortlist : [petId, ...now.shortlist].slice(0, SHORTLIST),
          })),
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
