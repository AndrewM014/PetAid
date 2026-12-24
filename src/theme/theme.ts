import { useColorScheme } from 'react-native';

const light = {
  dark: false,
  background: '#EEF3F4',
  surface: '#FFFFFF',
  text: '#0F2430',
  textSoft: '#4C5F69',
  line: '#D0DCDF',
  stage: '#D9E9EA',
  stageGround: '#FFFFFF',
  accent: '#12616E',
  accentSoft: '#D9ECEE',
  onAccent: '#FFFFFF',
  alert: '#C4281B',
  alertSoft: '#FBE5E1',
  alertText: '#A31F14',
  onAlert: '#FFFFFF',
  caution: '#7D4B00',
  cautionSoft: '#FCEBCB',
};

export type Theme = typeof light;

const dark: Theme = {
  dark: true,
  background: '#0C171D',
  surface: '#15262E',
  text: '#EAF2F4',
  textSoft: '#A3B6BE',
  line: '#2A434E',
  stage: '#1A323C',
  stageGround: '#2C4C57',
  accent: '#74CCD8',
  accentSoft: '#1D3E48',
  onAccent: '#06222A',
  alert: '#D13A2C',
  alertSoft: '#431F1B',
  alertText: '#FFA59A',
  onAlert: '#FFFFFF',
  caution: '#F2BD68',
  cautionSoft: '#3A2C12',
};

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

/** Atkinson Hyperlegible was drawn so letters stay apart when reading is hard. */
export const FONT = {
  regular: 'AtkinsonHyperlegibleNext_400Regular',
  semibold: 'AtkinsonHyperlegibleNext_600SemiBold',
  bold: 'AtkinsonHyperlegibleNext_700Bold',
} as const;

export const TYPE = {
  display: { fontFamily: FONT.bold, fontSize: 32, lineHeight: 37, letterSpacing: -0.4 },
  title: { fontFamily: FONT.bold, fontSize: 24, lineHeight: 30, letterSpacing: -0.2 },
  heading: { fontFamily: FONT.bold, fontSize: 19, lineHeight: 25 },
  lead: { fontFamily: FONT.regular, fontSize: 18, lineHeight: 27 },
  body: { fontFamily: FONT.regular, fontSize: 16, lineHeight: 23 },
  strong: { fontFamily: FONT.semibold, fontSize: 16, lineHeight: 22 },
  small: { fontFamily: FONT.regular, fontSize: 14, lineHeight: 20 },
} as const;

export const GAP = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 36 } as const;
export const ROUND = { s: 8, m: 14 } as const;
/** Reading width on tablets and the web. */
export const MAX_WIDTH = 720;
