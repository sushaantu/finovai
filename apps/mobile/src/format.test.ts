import { test, expect } from 'bun:test'
import {
  formatMerchantName,
  formatMonthChip,
  formatMonthKicker,
  formatMxn,
  formatRelativeDate,
  formatSignedMxn,
  initials,
  markInitials,
  parseMoneyInput,
} from './format'

test('formats Mexican amounts without a MXN suffix', () => {
  expect(formatMxn(4280)).toBe('$4,280')
  expect(formatMxn(124.5)).toBe('$124.50')
  expect(formatMxn(16000, 2)).toBe('$16,000.00')
  expect(formatSignedMxn(286, 'expense')).toBe('-$286.00')
  expect(formatSignedMxn(16000, 'income')).toBe('+$16,000.00')
})

test('relative dates use hoy, ayer, and a short month', () => {
  const now = new Date(2025, 8, 18)
  expect(formatRelativeDate('2025-09-18', now)).toBe('hoy')
  expect(formatRelativeDate('2025-09-17', now)).toBe('ayer')
  expect(formatRelativeDate('2025-09-05', now)).toBe('5 sep')
})

test('month labels stay in Spanish', () => {
  expect(formatMonthKicker('2025-09')).toBe('SEPTIEMBRE 2025')
  expect(formatMonthChip('2025-09')).toBe('Septiembre')
})

test('parses typed money and merchant initials', () => {
  expect(parseMoneyInput('32,000')).toBe(32000)
  expect(parseMoneyInput('124.50')).toBe(124.5)
  expect(initials('Uber Eats')).toBe('UE')
  expect(initials('BBVA', 1)).toBe('B')
  expect(initials('SAT', 3)).toBe('SAT')
  expect(markInitials('Uber Eats')).toBe('U')
  expect(markInitials('CLOUDFLARE SAN FRANCISCO')).toBe('C')
  expect(markInitials('SAT')).toBe('SAT')
  expect(formatMerchantName('CLOUDFLARE SAN FRANCISCO')).toBe('Cloudflare San Francisco')
  expect(formatMerchantName('BBVA')).toBe('BBVA')
  expect(formatMerchantName('Billpocket*Tienda123')).toBe('Billpocket')
  expect(formatMerchantName('Uber Trip Https://help.uber.com')).toBe('Uber Trip')
  expect(formatMerchantName('Cafe Sirena Sociedad De Mexico')).toBe('Cafe Sirena')
  expect(formatMerchantName('Inah 630000mnhikio 0001')).toBe('Inah')
  expect(formatMerchantName('La Emperatriz Mexico')).toBe('La Emperatriz')
  expect(formatMerchantName('El Bajio Polanco Mexico')).toBe('El Bajio Polanco')
})
