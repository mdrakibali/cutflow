export const colors = {
  text: '#232238',
  secondary: '#5E6077',
  muted: '#777890',
  background: '#F6F7FC',
  white: '#FFFFFF',
  primary: '#6749D7',
  primaryLight: '#8061F3',
  primaryDark: '#6848D9',
  lavender: '#EAE4FF',
  line: '#E4E1F0',
  selection: '#DAD0FF',
  success: '#247A64',
  successSurface: '#E3F5EE',
  error: '#C13C53',
  errorSurface: '#FBE8EC',
  shadow: '#32275A',
  glass: 'rgba(255, 255, 255, 0.88)',
  glassTint: 'rgba(255, 255, 255, 0.72)',
  glassEdge: 'rgba(255, 255, 255, 0.95)',
} as const;

export const gradients = {
  screen: ['#F2EEFF', '#F9FAFF', '#EBF5FC'],
  screenStops: [0, 0.52, 1],
  primary: [colors.primaryLight, colors.primaryDark],
  soft: ['#F4EEFF', '#F8FBFF', '#EAF6FC'],
} as const;

export const space = { xxs: 4, xs: 6, sm: 8, md: 12, lg: 16, gutter: 20, xl: 24, xxl: 32 } as const;
export const radius = {
  sm: 8,
  md: 12,
  control: 15,
  panel: 18,
  card: 22,
  large: 28,
  pill: 999,
} as const;
export const shadows = {
  glass: '0px 8px 18px rgba(50, 39, 90, 0.09)',
  floating: '0px 8px 20px rgba(50, 39, 90, 0.12)',
  primary: '0px 5px 8px rgba(103, 73, 215, 0.20)',
} as const;

export const fonts = {
  displayBold: 'Manrope_700Bold',
  displayExtra: 'Manrope_800ExtraBold',
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;
