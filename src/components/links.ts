import { Alert, Linking, Platform } from 'react-native';

function tell(title: string, message: string) {
  if (Platform.OS === 'web') window.alert(`${title}\n${message}`);
  else Alert.alert(title, message);
}

export async function dial(phone: string) {
  try {
    await Linking.openURL(`tel:${phone.replace(/[^\d+]/g, '')}`);
  } catch {
    tell('This device cannot make calls', `Phone ${phone} from another phone.`);
  }
}

export async function open(url: string) {
  try {
    await Linking.openURL(url);
  } catch {
    tell('Could not open the link', url);
  }
}

export const NEARBY_VETS = 'https://www.google.com/maps/search/?api=1&query=emergency+vet+near+me';
export const videoUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
