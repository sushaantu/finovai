import { useMemo } from 'react'
import {
  buildCategoryAnalysis,
  type FinanceTransaction,
} from '@finovai/core'
import { useHousehold, useSyncfyCredentials, useTransactions } from '@finovai/core/react'
import { useSession } from './session-context'
import { EMPTY_CATEGORY_ANALYSIS, EMPTY_PROFILE, EMPTY_SUMMARY } from './empty'
import {
  buildWeeklyLeak,
  syncfyCredentialIsConnected,
  syncfyCredentialNeedsReconnect,
} from './finance'

export function useFinance() {
  const { email } = useSession()
  const transactionsQuery = useTransactions(email)
  const credentialsQuery = useSyncfyCredentials(email)
  const householdQuery = useHousehold(email)

  const transactions: FinanceTransaction[] = transactionsQuery.data?.transactions ?? []
  const summary = transactionsQuery.data?.summary ?? EMPTY_SUMMARY()
  const profile = transactionsQuery.data?.profile ?? { ...EMPTY_PROFILE, email: email || '' }
  const categoryAnalysis = transactionsQuery.data?.categoryAnalysis
    ?? (transactions.length ? buildCategoryAnalysis(transactions, summary, profile) : EMPTY_CATEGORY_ANALYSIS())
  const credentials = credentialsQuery.data?.credentials ?? []
  const connected = credentials.filter(syncfyCredentialIsConnected)
  const hasConnectedInstitution = connected.length > 0
  const hasReconnectRequired = credentials.some(syncfyCredentialNeedsReconnect)
  const leak = useMemo(() => buildWeeklyLeak(transactions), [transactions])

  return {
    email,
    transactionsQuery,
    credentialsQuery,
    householdQuery,
    transactions,
    summary,
    profile,
    categoryAnalysis,
    credentials,
    connected,
    hasConnectedInstitution,
    hasReconnectRequired,
    hasTransactions: transactions.length > 0,
    leak,
    currency: profile.currency || transactions[0]?.currency || 'MXN',
    householdInvites: householdQuery.data?.invites ?? [],
    loadError: transactionsQuery.error instanceof Error ? transactionsQuery.error.message : null,
  }
}
