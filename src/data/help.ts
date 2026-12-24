export interface HelpLine {
  region: string;
  name: string;
  phone: string;
  note: string;
}

/** Checked against each service's own site in December 2026. */
export const POISON_LINES: HelpLine[] = [
  { region: 'USA', name: 'ASPCA Poison Control', phone: '+1 888 426 4435', note: 'Day and night. A fee applies.' },
  { region: 'UK', name: 'Animal PoisonLine', phone: '+44 1202 509000', note: 'Day and night. £35 to £45 per case.' },
  { region: 'Australia', name: 'Animal Poisons Helpline', phone: '1300 869 738', note: 'Day and night. From $79 AUD.' },
  { region: 'New Zealand', name: 'Animal Poisons Helpline', phone: '0800 869 738', note: 'Day and night. A fee may apply.' },
];

export interface KitItem {
  id: string;
  name: string;
  use: string;
}

export const KIT: KitItem[] = [
  { id: 'gauze', name: 'Gauze pads and clean cloths', use: 'Press on a bleeding wound' },
  { id: 'dressing', name: 'Non-stick dressings', use: 'Go under a bandage, or over a burn' },
  { id: 'bandage', name: 'Self-sticking bandage', use: 'Holds a dressing without pulling fur' },
  { id: 'saline', name: 'Sterile saline', use: 'Rinses eyes and wounds' },
  { id: 'tweezers', name: 'Blunt-ended tweezers', use: 'Take out an object you can see' },
  { id: 'gloves', name: 'Disposable gloves', use: 'Protect you from chemicals and blood' },
  { id: 'towel', name: 'Towel and blanket', use: 'Warmth, safe handling and carrying' },
  { id: 'muzzle', name: 'Soft muzzle that fits', use: 'Pain makes gentle pets bite' },
  { id: 'cone', name: 'Recovery cone', use: 'Stops licking and eye rubbing' },
  { id: 'thermometer', name: 'Digital thermometer', use: 'Normal is 37.5 to 39.2 °C' },
  { id: 'light', name: 'Small torch', use: 'Look in the mouth or for a wound' },
  { id: 'scissors', name: 'Round-tipped scissors', use: 'Cut bandage and matted fur' },
  { id: 'card', name: 'Old bank card', use: 'Scrape out a bee sting' },
  { id: 'papers', name: 'Vaccine record and medicine list', use: 'The first thing an emergency vet asks for' },
];
