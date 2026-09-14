export type ColorScheme = 'light' | 'dark'

export type Theme = {
  scheme: ColorScheme
  paper: string
  ink: string
  body: string
  muted: string
  faint: string
  soft: string
  line: string
  border: string
  card: string
  input: string
  track: string
  accent: string
  accentBright: string
  teal: string
  bar: string
  barMuted: string
  onAccent: string
  buttonEdge: string
  income: string
  expense: string
  gradient: readonly [string, string]
}

export const dark: Theme = {
  scheme: 'dark',
  paper: '#0B0E13',
  ink: '#F5F7FA',
  body: '#E7ECF2',
  muted: '#8A97A5',
  faint: '#6B7684',
  soft: '#C3CDD8',
  line: '#232B36',
  border: '#2E3742',
  card: '#12202B',
  input: '#10151C',
  track: '#1A222C',
  accent: '#2B7AE8',
  accentBright: '#4A90F2',
  teal: '#00D4AA',
  bar: '#3FC3DB',
  barMuted: '#4F9CAD',
  onAccent: '#FFFFFF',
  buttonEdge: '#1C6FA8',
  income: '#3DDC97',
  expense: '#E05A5A',
  gradient: ['#2B7AE8', '#00D4AA'],
}

export const light: Theme = {
  scheme: 'light',
  paper: '#FFFFFF',
  ink: '#0A1628',
  body: '#0A1628',
  muted: '#5B6B7C',
  faint: '#5B6B7C',
  soft: '#3D4D5C',
  line: '#E4EBF2',
  border: '#D5DEE8',
  card: '#F4F7FA',
  input: '#FFFFFF',
  track: '#E4EBF2',
  accent: '#2B7AE8',
  accentBright: '#2B7AE8',
  teal: '#00D4AA',
  bar: '#3FC3DB',
  barMuted: '#4F9CAD',
  onAccent: '#FFFFFF',
  buttonEdge: '#1C6FA8',
  income: '#0F7B4A',
  expense: '#B42318',
  gradient: ['#2B7AE8', '#00D4AA'],
}
