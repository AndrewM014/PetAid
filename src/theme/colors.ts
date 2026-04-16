export const Colors = {
  primary: '#2E7D32',       // Deep green
  primaryLight: '#4CAF50',  // Medium green
  primaryPale: '#E8F5E9',   // Very light green
  secondary: '#FF6F00',     // Amber/orange for urgency
  secondaryLight: '#FFB300',
  danger: '#D32F2F',        // Red for emergency
  dangerLight: '#FFEBEE',
  warning: '#F57C00',       // Orange warning
  warningLight: '#FFF3E0',
  info: '#1565C0',          // Blue info
  infoLight: '#E3F2FD',
  success: '#388E3C',
  successLight: '#E8F5E9',
  white: '#FFFFFF',
  black: '#1A1A1A',
  gray100: '#F5F5F5',
  gray200: '#EEEEEE',
  gray300: '#E0E0E0',
  gray400: '#BDBDBD',
  gray500: '#9E9E9E',
  gray600: '#757575',
  gray700: '#616161',
  gray800: '#424242',
  text: '#1A1A1A',
  textSecondary: '#757575',
  background: '#F9FAFB',
  surface: '#FFFFFF',
  border: '#E0E0E0',
  shadow: 'rgba(0,0,0,0.1)',
  overlay: 'rgba(0,0,0,0.5)',

  // Emergency severity colors
  critical: '#B71C1C',
  urgent: '#E65100',
  moderate: '#F9A825',
  mild: '#2E7D32',
};

export type ColorKey = keyof typeof Colors;
