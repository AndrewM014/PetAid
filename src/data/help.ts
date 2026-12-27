import type { Kind } from './types';

export interface HelpLine {
  region: string;
  name: string;
  phone: string;
  note: string;
}

/** Checked against each service's own site in December 2026. */
export const POISON_LINES: HelpLine[] = [
  { region: 'USA', name: 'ASPCA Poison Control', phone: '+1 888 426 4435', note: 'Day and night. A fee applies.' },
  { region: 'USA', name: 'Pet Poison Helpline', phone: '+1 855 764 7661', note: 'Day and night. $99 per case.' },
  { region: 'UK', name: 'Animal PoisonLine', phone: '+44 1202 509000', note: 'Day and night. £35 to £45 per case.' },
  { region: 'Australia', name: 'Animal Poisons Helpline', phone: '1300 869 738', note: 'Day and night. From $79 AUD.' },
  { region: 'New Zealand', name: 'Animal Poisons Helpline', phone: '0800 869 738', note: 'Day and night. A fee may apply.' },
];

export interface KitItem {
  id: string;
  name: string;
  use: string;
  /** Kinds of pet the item is for. Left out when it suits all of them. */
  kinds?: Kind[];
}

const FURRY: Kind[] = ['dog', 'cat', 'small', 'hoofed'];
const LAND: Kind[] = [...FURRY, 'bird', 'poultry', 'reptile'];

const KIT: KitItem[] = [
  { id: 'gauze', name: 'Gauze pads and clean cloths', use: 'Press on a bleeding wound', kinds: LAND },
  { id: 'dressing', name: 'Non-stick dressings', use: 'Go under a bandage, or over a burn', kinds: LAND },
  { id: 'bandage', name: 'Self-sticking bandage', use: 'Holds a dressing without pulling fur', kinds: ['dog', 'cat', 'hoofed'] },
  { id: 'saline', name: 'Sterile saline', use: 'Rinses eyes and wounds', kinds: LAND },
  { id: 'cornflour', name: 'Cornflour', use: 'Dab on a bleeding claw or beak tip', kinds: ['bird', 'poultry', 'reptile', 'small', 'invertebrate'] },
  { id: 'tweezers', name: 'Blunt-ended tweezers', use: 'Take out an object you can see', kinds: LAND },
  { id: 'gloves', name: 'Disposable gloves', use: 'Protect you, and protect delicate skin' },
  { id: 'towel', name: 'Towel and blanket', use: 'Warmth, safe handling and carrying', kinds: LAND },
  { id: 'box', name: 'Small box with air holes', use: 'A dark, quiet place on the way to the vet', kinds: ['small', 'bird', 'poultry', 'reptile', 'amphibian', 'invertebrate'] },
  { id: 'heat', name: 'Heat pad or hot water bottle', use: 'Goes under half the box, wrapped in a towel', kinds: ['small', 'bird', 'poultry', 'reptile'] },
  { id: 'muzzle', name: 'Soft muzzle that fits', use: 'Pain makes gentle pets bite', kinds: ['dog', 'cat'] },
  { id: 'cone', name: 'Recovery cone', use: 'Stops licking and eye rubbing', kinds: ['dog', 'cat'] },
  { id: 'thermometer', name: 'Digital thermometer', use: 'Normal is 37.5 to 39.2 °C', kinds: ['dog', 'cat'] },
  { id: 'homeThermometer', name: 'Thermometer for the tank or cage', use: 'Shows if their home is too hot or too cold', kinds: ['small', 'bird', 'reptile', 'amphibian', 'fish', 'invertebrate'] },
  { id: 'testKit', name: 'Water test kit', use: 'Checks ammonia, nitrite and pH', kinds: ['fish', 'amphibian'] },
  { id: 'waterConditioner', name: 'Water conditioner', use: 'Takes chlorine out of tap water', kinds: ['fish', 'amphibian'] },
  { id: 'airPump', name: 'Battery air pump and air stone', use: 'Adds oxygen in a power cut', kinds: ['fish'] },
  { id: 'tub', name: 'Clean tub with a lid', use: 'Holds them while you fix the tank', kinds: ['fish', 'amphibian'] },
  { id: 'spray', name: 'Spray bottle for clean water', use: 'Keeps skin and air damp', kinds: ['amphibian', 'invertebrate', 'reptile'] },
  { id: 'brush', name: 'Soft, fine paintbrush', use: 'Gentle dabbing and cleaning', kinds: ['invertebrate'] },
  { id: 'headcollar', name: 'Head collar and lead rope', use: 'Lets you hold them safely', kinds: ['hoofed'] },
  { id: 'light', name: 'Small torch', use: 'Look in the mouth or for a wound' },
  { id: 'scissors', name: 'Round-tipped scissors', use: 'Cut bandage and matted fur', kinds: FURRY },
  { id: 'card', name: 'Old bank card', use: 'Scrape out a bee sting', kinds: ['dog', 'cat'] },
  { id: 'papers', name: 'Vet records and medicine list', use: 'The first thing an emergency vet asks for' },
];

export const kitFor = (kind: Kind) => KIT.filter((item) => !item.kinds || item.kinds.includes(kind));
