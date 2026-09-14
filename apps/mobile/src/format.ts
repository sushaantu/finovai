const MX_MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const MX_MONTHS_LONG = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
]
const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']

function parseDay(value: string) {
  const date = new Date(`${value.slice(0, 10)}T12:00:00`)
  return Number.isNaN(date.getTime()) ? null : date
}

function groupThousands(value: string) {
  const [whole, fraction] = value.split('.')
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return fraction == null ? grouped : `${grouped}.${fraction}`
}

export function formatMxn(value: number, decimals: 0 | 2 | 'auto' = 'auto') {
  const abs = Math.abs(value)
  const places = decimals === 'auto' ? (Number.isInteger(abs) ? 0 : 2) : decimals
  const body = groupThousands(abs.toFixed(places))
  return `$${body}`
}

export function formatSignedMxn(value: number, type: 'income' | 'expense', decimals: 0 | 2 | 'auto' = 2) {
  const amount = formatMxn(value, decimals)
  return type === 'income' ? `+${amount}` : `-${amount}`
}

export function formatMonthLabel(month: string) {
  const [year, monthNumber] = month.split('-')
  const index = Number(monthNumber) - 1
  if (!year || !Number.isFinite(index) || index < 0 || index > 11) return month
  return `${MX_MONTHS_LONG[index]} ${year}`
}

export function formatMonthKicker(month: string) {
  return formatMonthLabel(month).toUpperCase()
}

export function formatMonthChip(month: string) {
  const index = Number(month.slice(5, 7)) - 1
  if (!Number.isFinite(index) || index < 0 || index > 11) return month
  return MX_MONTHS_LONG[index].replace(/^./, (letter) => letter.toUpperCase())
}

export function formatRelativeDate(value: string, now = new Date()) {
  const date = parseDay(value)
  if (!date) return value
  const today = new Date(now)
  today.setHours(12, 0, 0, 0)
  const diff = Math.round((today.getTime() - date.getTime()) / 86_400_000)
  if (diff === 0) return 'hoy'
  if (diff === 1) return 'ayer'
  return `${date.getDate()} ${MX_MONTHS[date.getMonth()]}`
}

export function formatClock(now = new Date()) {
  return new Intl.DateTimeFormat('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false }).format(now)
}

export function weekdayName(date: Date) {
  return WEEKDAYS[date.getDay()]
}

export function weekdayFromIndex(day: number) {
  return WEEKDAYS[day] ?? ''
}

export function currentMonth(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

export function isoDay(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export function parseMoneyInput(value: string): number | null {
  const normalized = value.replace(/[^\d.,-]/g, '').trim()
  if (!normalized) return null
  const hasCommaDecimal = /,\d{1,2}$/.test(normalized)
  const clean = hasCommaDecimal
    ? normalized.replace(/\./g, '').replace(',', '.')
    : normalized.replace(/,/g, '')
  const number = Number(clean)
  return Number.isFinite(number) && number >= 0 ? Math.round(number * 100) / 100 : null
}

export function moneyInputValue(value: number | null | undefined) {
  return value && value > 0 ? String(value) : ''
}

export function formatSyncTime(value: string | null, now = new Date()) {
  if (!value) return null
  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) return null
  const sameDay = date.toDateString() === now.toDateString()
  const time = new Intl.DateTimeFormat('es-MX', { hour: 'numeric', minute: '2-digit', hour12: false }).format(date)
  if (sameDay) return `hoy ${time}`
  return `${date.getDate()} ${MX_MONTHS[date.getMonth()]} ${time}`
}

export function initials(value: string, max = 2) {
  const words = value
    .replace(/[^A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase()
  return (words[0] || value).slice(0, max).toUpperCase()
}

export function markInitials(name: string) {
  const cleaned = name.replace(/[^A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ ]+/g, ' ').trim()
  if (/^sat$/i.test(cleaned)) return 'SAT'
  const token = cleaned.split(/\s+/)[0] || name
  if (token.length <= 3) return token.toUpperCase()
  return token[0]!.toUpperCase()
}

const KEEP_CASE = new Set(['BBVA', 'SAT', 'CFE', 'HSBC', 'ATM', 'SPEI', 'MXN'])

export function formatMerchantName(name: string) {
  const trimmed = name
    .replace(/https?:\/\/\S+/gi, '')
    .split('*')[0]
    .replace(/\b(s\.?\s*a\.?\s*(de\s*)?c\.?\s*v\.?)\b/gi, '')
    .replace(/\bsociedad de\b[\s\S]*/i, '')
    .replace(/\b\d{5,}[a-z0-9]*\b/gi, '')
    .replace(/\bciudad de mex\w*\b/gi, '')
    .replace(/\b(mexico|méxico)\s*$/i, '')
    .replace(/(\s+\d+)+\s*$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  const upper = trimmed.toUpperCase()
  if (KEEP_CASE.has(upper)) return upper
  if (upper === 'OXXO') return 'Oxxo'
  if (!trimmed) return name.trim()
  if (trimmed !== upper && /[a-z]/.test(trimmed)) return trimmed
  return trimmed.toLowerCase().replace(/(^|\s)\S/g, (chunk) => chunk.toUpperCase())
}
