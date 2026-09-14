import { test, expect } from 'bun:test'
import type { FinanceTransaction } from '@finovai/core'
import {
  budgetCopy,
  buildWeeklyLeak,
  leakHeadline,
  markColor,
  syncfyCredentialIsConnected,
} from './finance'

function txn(partial: Partial<FinanceTransaction> & Pick<FinanceTransaction, 'date' | 'amount' | 'category'>): FinanceTransaction {
  return {
    id: partial.id || `${partial.date}-${partial.amount}-${partial.category}`,
    email: 'ana@correo.mx',
    type: 'expense',
    currency: 'MXN',
    description: partial.merchant || partial.category,
    merchant: partial.merchant || null,
    notes: null,
    source: 'syncfy',
    confidence: 1,
    rawSource: null,
    cartolaImportId: null,
    created_at: `${partial.date}T12:00:00Z`,
    ...partial,
  }
}

test('weekly leak groups merchants and writes the chat headline', () => {
  const now = new Date(2025, 8, 18)
  const leak = buildWeeklyLeak([
    txn({ date: '2025-09-18', amount: 2140, category: 'Comida fuera', merchant: 'Uber Eats' }),
    txn({ date: '2025-09-16', amount: 1280, category: 'Comida fuera', merchant: 'Rappi' }),
    txn({ date: '2025-09-15', amount: 860, category: 'Comida fuera', merchant: 'Didi Food' }),
    txn({ date: '2025-09-17', amount: 124.5, category: 'Supermercado', merchant: 'Oxxo' }),
    txn({ date: '2025-09-10', amount: 16000, category: 'Sueldo', merchant: 'BBVA', type: 'income' }),
  ], now)

  expect(leak?.category).toBe('Comida fuera')
  expect(leak?.amount).toBe(4280)
  expect(leak?.merchants.map((item) => item.name)).toEqual(['Uber Eats', 'Rappi', 'Didi Food'])
  expect(leakHeadline(leak!)).toBe('Tu fuga de esta semana: $4,280 en Comida fuera.')
  expect(leak?.savingsAmount).toBe(1648)
  expect(leak?.savingsHint).toContain('recuperas ~$1,648 al mes')
})

test('budget copy stays read-only and flags remaining room', () => {
  expect(budgetCopy(15580, 20000).body).toContain('$15,580')
  expect(budgetCopy(15580, 20000).status).toBe('under')
  expect(budgetCopy(21000, 20000).status).toBe('over')
  expect(budgetCopy(15580, null).status).toBe('unset')
})

test('merchant marks and connected credentials stay stable', () => {
  expect(markColor('Uber Eats')).toBe('#3B82C4')
  expect(markColor('Oxxo')).toBe('#E8A317')
  expect(syncfyCredentialIsConnected({
    id: '1',
    syncfyCredentialId: 'bbva',
    siteName: 'BBVA',
    status: 'synced',
    lastSuccessfulSyncAt: null,
    lastPullAt: null,
    cooldownSeconds: 0,
    ready: true,
    connectionState: 'ready',
  })).toBe(true)
})
