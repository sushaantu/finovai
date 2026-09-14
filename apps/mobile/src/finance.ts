import type { FinanceTransaction, SyncfyCredential } from '@finovai/core'
import { formatMxn, isoDay, weekdayFromIndex } from './format'

export interface MerchantBar {
  name: string
  amount: number
}

export interface WeeklyLeak {
  category: string
  amount: number
  merchants: MerchantBar[]
  savingsAmount: number
  savingsHint: string
}

const WEEK_HINT_RATIO = 0.385

export function syncfyCredentialNeedsReconnect(credential: SyncfyCredential) {
  return credential.connectionState === 'action_required' ||
    credential.connectionState === 'abandoned' ||
    credential.needsReconnect === true ||
    credential.status === 'needs_reconnect'
}

export function syncfyCredentialIsConnected(credential: SyncfyCredential) {
  return credential.connectionState === 'ready' || credential.status === 'synced'
}

export function credentialLabel(credential: SyncfyCredential) {
  return credential.siteName || credential.syncfyCredentialId
}

export function dayWindowStart(now: Date, days: number) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1))
  return isoDay(start)
}

function expensesInRange(transactions: FinanceTransaction[], fromDay: string, toDay: string) {
  return transactions.filter((transaction) => (
    transaction.type === 'expense' &&
    transaction.date >= fromDay &&
    transaction.date <= toDay
  ))
}

function merchantName(transaction: FinanceTransaction) {
  return (transaction.merchant || transaction.description || 'Movimiento').trim()
}

export function topMerchants(transactions: FinanceTransaction[], limit = 3): MerchantBar[] {
  const totals = new Map<string, number>()
  for (const transaction of transactions) {
    const name = merchantName(transaction)
    totals.set(name, (totals.get(name) || 0) + transaction.amount)
  }
  return [...totals.entries()]
    .map(([name, amount]) => ({ name, amount: Math.round(amount * 100) / 100 }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, limit)
}

function weekdayTotals(transactions: FinanceTransaction[]) {
  const totals = new Map<number, number>()
  for (const transaction of transactions) {
    const date = new Date(`${transaction.date.slice(0, 10)}T12:00:00`)
    if (Number.isNaN(date.getTime())) continue
    totals.set(date.getDay(), (totals.get(date.getDay()) || 0) + transaction.amount)
  }
  return [...totals.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([day, amount]) => ({ day, amount, name: weekdayFromIndex(day) }))
}

export function buildWeeklyLeak(transactions: FinanceTransaction[], now = new Date()): WeeklyLeak | null {
  const toDay = isoDay(now)
  const weekFrom = dayWindowStart(now, 7)
  const monthFrom = dayWindowStart(now, 30)
  let pool = expensesInRange(transactions, weekFrom, toDay)
  if (pool.length === 0) pool = expensesInRange(transactions, monthFrom, toDay)
  if (pool.length === 0) return null

  const byCategory = new Map<string, FinanceTransaction[]>()
  for (const transaction of pool) {
    const list = byCategory.get(transaction.category) || []
    list.push(transaction)
    byCategory.set(transaction.category, list)
  }

  const [category, categoryTx] = [...byCategory.entries()]
    .map(([name, list]) => [name, list] as const)
    .sort((a, b) => b[1].reduce((sum, item) => sum + item.amount, 0) - a[1].reduce((sum, item) => sum + item.amount, 0))[0]

  const amount = Math.round(categoryTx.reduce((sum, item) => sum + item.amount, 0) * 100) / 100
  const merchants = topMerchants(categoryTx)
  const savingsAmount = Math.round(amount * WEEK_HINT_RATIO)
  const days = weekdayTotals(categoryTx)
  const peakDays = days.filter((item) => item.amount > 0).slice(0, 2).map((item) => item.name)
  const food = /comida|restaur|food|eats/i.test(category)
  const savingsHint = food && peakDays.length === 2
    ? `Si dejas los pedidos de ${peakDays[0]} y ${peakDays[1]}, recuperas ~${formatMxn(savingsAmount)} al mes.`
    : `Si recortas un tercio en ${category}, recuperas ~${formatMxn(savingsAmount)} al mes.`

  return { category, amount, merchants, savingsAmount, savingsHint }
}

export const EMPTY_CHAT_FAQS: Record<string, string> = {
  '¿Por qué solo lectura?': 'FinovAI solo lee tus movimientos para encontrar fugas y patrones. No puede transferir, pagar ni sacar dinero. Nunca.',
  '¿Qué bancos puedo conectar?': 'Puedes conectar bancos, tarjetas y el SAT en México — BBVA, Santander, Citibanamex, Nu, Hey Banco y más — siempre en solo lectura vía Syncfy.',
  '¿Es seguro?': 'La conexión es de solo lectura vía Syncfy. FinovAI nunca mueve tu dinero y puedes desconectar cuando quieras.',
}

export const AVAILABLE_MARKS = [
  { label: 'B', name: 'BBVA' },
  { label: 'S', name: 'Santander' },
  { label: 'C', name: 'Citibanamex' },
  { label: 'N', name: 'Nu' },
  { label: 'SAT', name: 'SAT' },
]

export const CATEGORY_COLORS: Record<string, string> = {
  'Comida fuera': '#3FC3DB',
  'Supermercado': '#E8A317',
  'Súper y despensa': '#E8A317',
  'Compras': '#8B6CCF',
  'Transporte': '#4A90F2',
  'Servicios': '#4F9CAD',
  'Hogar': '#4F9CAD',
  'Suscripciones': '#E05A8A',
  'Ocio': '#E8A317',
  'Salud': '#3DDC97',
  'Impuestos': '#8A97A5',
}

const MARK_COLORS = ['#3B82C4', '#E8A317', '#0F7B4A', '#7C5CBF', '#E05A8A', '#4F9CAD', '#4A90F2']

const NAMED_MARKS: Array<{ match: RegExp; color: string }> = [
  { match: /uber/, color: '#3B82C4' },
  { match: /oxxo/, color: '#E8A317' },
  { match: /bbva/, color: '#0F7B4A' },
  { match: /sat/, color: '#6B7684' },
  { match: /spotify/, color: '#1DB954' },
  { match: /rappi/, color: '#FF441F' },
  { match: /didi/, color: '#FF8800' },
  { match: /nu\b|nubank/, color: '#820AD1' },
  { match: /santander/, color: '#EC0000' },
]

export function markColor(name: string) {
  const normalized = name.toLowerCase()
  const named = NAMED_MARKS.find((item) => item.match.test(normalized))
  if (named) return named.color
  let hash = 0
  for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) >>> 0
  return MARK_COLORS[hash % MARK_COLORS.length]
}

export function leakHeadline(leak: WeeklyLeak) {
  return `Tu fuga de esta semana: ${formatMxn(leak.amount)} en ${leak.category}.`
}

export function budgetCopy(spent: number, goal: number | null) {
  if (!goal || goal <= 0) {
    return {
      body: `Este mes llevas ${formatMxn(spent)} gastados. Agrega un presupuesto en Ajustes para saber si vas bien.`,
      remaining: null as number | null,
      status: 'unset' as const,
    }
  }
  const remaining = Math.round((goal - spent) * 100) / 100
  if (spent > goal) {
    return {
      body: `Del presupuesto del mes vas en ${formatMxn(spent)} de ${formatMxn(goal)}. Ya te pasaste.`,
      remaining,
      status: 'over' as const,
    }
  }
  return {
    body: `Del presupuesto del mes vas en ${formatMxn(spent)} de ${formatMxn(goal)}. Todavía vas bien.`,
    remaining,
    status: remaining / goal <= 0.15 ? 'near' as const : 'under' as const,
  }
}
