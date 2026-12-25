export const colors = {
  text: '#232238',
  secondary: '#5E6077',
  background: '#F6F7FC',
  white: '#FFFFFF',
  primary: '#6749D7',
  primaryLight: '#8061F3',
  primaryDark: '#6848D9',
  success: '#247A64',
  error: '#C13C53',
} as const;

export const gradients = {
  screen: ['#F2EEFF', '#F9FAFF', '#EBF5FC'],
  screenStops: [0, 0.52, 1],
  primary: [colors.primaryLight, colors.primaryDark],
} as const;
