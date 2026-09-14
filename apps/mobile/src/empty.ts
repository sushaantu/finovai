import {
  DEFAULT_FINANCE_CURRENCY,
  type CategoryAnalysis,
  type FinanceSummary,
  type FinancialProfile,
} from '@finovai/core'
import { currentMonth, formatMonthLabel } from './format'

export const EMPTY_SUMMARY = (now = new Date()): FinanceSummary => ({
  month: currentMonth(now),
  monthlyIncome: 0,
  monthlySpending: 0,
  netBalance: 0,
  transactionCount: 0,
  dataCoverage: {
    firstDate: null,
    lastDate: null,
    firstMonth: null,
    lastMonth: null,
    monthCount: 0,
    transactionCount: 0,
    preliminary: true,
  },
  topSpendingCategory: 'Sin datos',
  topSpendingCategoryAmount: 0,
  unusualHighSpendDay: null,
  recurringExpenses: [],
  estimatedSavingsOpportunity: 0,
})

export const EMPTY_PROFILE: FinancialProfile = {
  email: '',
  currency: DEFAULT_FINANCE_CURRENCY,
  monthlyIncome: null,
  monthlyBudget: null,
  categoryBudgets: {},
}

export const EMPTY_CATEGORY_ANALYSIS = (now = new Date()): CategoryAnalysis => {
  const month = currentMonth(now)
  return {
    period: month,
    periodLabel: formatMonthLabel(month),
    previousPeriod: null,
    spendingTotal: 0,
    incomeTotal: 0,
    budgetTotal: null,
    budgetSource: 'missing',
    fixedExpenseShare: null,
    fixedExpenseLimit: null,
    summaryAdvice: 'Falta tu ingreso y presupuesto mensual.',
    categories: [],
    monthRows: [],
  }
}
