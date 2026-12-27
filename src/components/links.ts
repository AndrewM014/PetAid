import { Alert, Linking, Platform } from 'react-native';

export function tell(title: string, message: string) {
  if (Platform.OS === 'web') window.alert(`${title}\n${message}`);
  else Alert.alert(title, message);
}

const KEYPAD = ['abc', 'def', 'ghi', 'jkl', 'mno', 'pqrs', 'tuv', 'wxyz'];

/** The digits to ring: "1-800-PET-CARE" is 18007382273, and "555 0100 ext 2" is 5550100. */
export function phoneDigits(phone: string) {
  const first = phone
    .toLowerCase()
    .replace(/^[^\d+]+/, '')
    .split(/\bext|\bx ?\d|\bor\b|[#*,;/]/)[0];
  const plus = first.startsWith('+') ? '+' : '';
  // "+44 (0)20" is written for people. The 0 is not dialled after a country code.
  const written = plus ? first.replace('(0)', '') : first;
  return plus + written.replace(/[a-z]/g, (c) => String(KEYPAD.findIndex((keys) => keys.includes(c)) + 2)).replace(/\D/g, '');
}

export async function dial(phone: string) {
  try {
    await Linking.openURL(`tel:${phoneDigits(phone)}`);
  } catch {
    tell('This device cannot make calls', `Phone ${phone} from another phone.`);
  }
}

/** Opens web pages only, never another kind of link. */
export async function open(url: string) {
  try {
    if (!/^https:\/\//i.test(url)) throw new Error('Not a web page');
    await Linking.openURL(url);
  } catch {
    tell('Could not open the link', url);
  }
}

export async function writeTo(address: string, subject: string) {
  try {
    await Linking.openURL(`mailto:${address}?subject=${encodeURIComponent(subject)}`);
  } catch {
    tell('No email app opened', `Write to ${address}.`);
  }
}

export const NEARBY_VETS = 'https://www.google.com/maps/search/?api=1&query=emergency+vet+near+me';
export const videoUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
