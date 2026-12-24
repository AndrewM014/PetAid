import { Asset } from 'expo-asset';
import { MODELS } from './models.generated';

/** The pet's model as base64, fetched from the site's own files. */
export async function readModel(id: string): Promise<string> {
  const response = await fetch(Asset.fromModule(MODELS[id as keyof typeof MODELS]).uri);
  if (!response.ok) throw new Error(`Model ${id}: ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  let text = '';
  for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(text);
}
