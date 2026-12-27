/** Everything on the help page. `npm run build:support` copies it to store/support.md for the web. */

/** The name on the store listing, and the address people can write to. */
export const PUBLISHER = 'Geo-CurioCity';
export const CONTACT = 'geoquriocity@gmail.com';

const PAGES = 'https://github.com/AndrewM014/PetAid/blob/main';
export const PRIVACY_POLICY = `${PAGES}/store/privacy.md`;
export const SUPPORT_PAGE = `${PAGES}/store/support.md`;

export const SHORT_DISCLAIMER = 'General first aid information, not veterinary advice. It keeps your pet safe until a vet can help, and does not replace one.';

export const DISCLAIMER = [
  'PetAid gives general first aid information. It is not veterinary advice, and it cannot diagnose or treat your pet.',
  'In an emergency, phone a vet as soon as you can. See one even if your pet seems better. If a vet tells you something different, follow the vet.',
  'The guides are written from the published advice listed in each one. No vet has reviewed PetAid itself.',
  'The 3D models show where and how to help. They are simplified, so your pet will not look exactly the same.',
  'A hurt or frightened animal can bite, kick or scratch. Keep yourself safe first.',
  'The organisations and video makers we link to are not part of PetAid and do not endorse it.',
  'You use PetAid at your own risk. As far as the law allows, its makers are not liable for loss or injury that comes from using it.',
];

export const QUESTIONS: { question: string; answer: string }[] = [
  {
    question: 'How do I know if it is an emergency?',
    answer:
      'Phone a vet now if your pet is struggling to breathe, has collapsed, will not wake, is having a seizure, may have eaten something poisonous, or is bleeding and it will not stop. Each guide also says how fast to act. If you are not sure, phone and ask.',
  },
  {
    question: 'Does PetAid replace a vet?',
    answer: 'No. It helps you in the minutes before a vet can. See a vet afterwards, even if your pet seems better.',
  },
  {
    question: 'Who wrote the guides?',
    answer:
      'They are written from advice published by veterinary schools, animal charities, the American Red Cross and others. Open a guide and tap Signs to see its sources. No vet has reviewed PetAid itself.',
  },
  {
    question: 'My kind of pet is not on the list. What do I do?',
    answer:
      'Phone a vet first. If you need steps while you wait, choose the closest pet of the same sort, such as another small bird. Never use dog or cat steps for other animals, because they can do harm.',
  },
  {
    question: 'Can I give my pet human medicine?',
    answer: 'Not unless a vet tells you to. Common painkillers such as paracetamol and ibuprofen can kill pets.',
  },
  {
    question: 'There is no poison line for my country. Who do I phone?',
    answer:
      'Phone your nearest vet. Tell them what your pet ate, how much and when, and keep the packet. The lines in the app may not be able to help callers from other countries.',
  },
  {
    question: 'How do I save my vet’s number?',
    answer: 'Open Call a vet, fill in the number and tap Save vet. After that, Call vet in every guide opens your phone with the number ready.',
  },
  {
    question: 'Does it work without a connection?',
    answer: 'Yes. The guides, 3D models and kit list are inside the app. Videos, the map search, source links and ads need a connection.',
  },
  {
    question: 'Why are there ads?',
    answer:
      'They help pay for the app, which is free. They appear only on the kit page and at the end of the first page, never in a guide or on the vet page.',
  },
  {
    question: 'What happens to my details?',
    answer:
      'Your pets, your vet’s number and your kit list are saved only on your phone, and uninstalling the app removes them. Google collects some data to show ads. The privacy policy explains what, and how to change your choices.',
  },
  {
    question: 'I found a mistake. How do I tell you?',
    answer: 'Email us with the name of the guide and what is wrong. Please do not email about a pet that needs help now. Phone a vet.',
  },
];

export const CREDITS: { what: string; who: string; url: string }[] = [
  { what: '3D pets', who: 'Mint, made with its AI model generator. CC0', url: 'https://mint.gg/free-3d-models' },
  { what: 'Backgrounds', who: 'Poly Haven. CC0', url: 'https://polyhaven.com/hdris' },
  { what: 'First aid kit model', who: 'Quaternius. CC0', url: 'https://quaternius.com' },
  { what: 'Hand model', who: 'WebXR Input Profiles, copyright 2019 Amazon. MIT licence', url: 'https://github.com/immersive-web/webxr-input-profiles' },
  { what: '3D software', who: 'three.js. MIT licence', url: 'https://threejs.org' },
  { what: 'Lettering', who: 'Atkinson Hyperlegible Next, Braille Institute. SIL Open Font Licence', url: 'https://www.brailleinstitute.org/freefont/' },
  { what: 'Icons', who: 'Material Design Icons. Apache 2.0', url: 'https://pictogrammers.com/library/mdi/' },
];

export const ALL_CREDITS = `${PAGES}/CREDITS.md`;
