import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import { MODELS } from './models.generated';

/** The pet's model as base64, read from the files inside the app. */
export async function readModel(id: string): Promise<string> {
  const asset = Asset.fromModule(MODELS[id as keyof typeof MODELS]);
  await asset.downloadAsync();
  if (!asset.localUri) throw new Error(`No file for ${id}`);
  return new File(asset.localUri).base64();
}
