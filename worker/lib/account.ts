import {
  ensureEmailAuthTables,
  ensureFinanceTables,
  ensureHouseholdTables,
  ensureSyncfyTables,
} from './db'
import type { Env, SyncfyCredentialRow, SyncfyUserRow } from './shared'
import { deleteSyncfyCredentialForEmail } from './syncfy'

export async function deleteAccountForEmail(env: Env, email: string): Promise<{
  deletedCredentials: number
  deletedTransactions: number
}> {
  await ensureEmailAuthTables(env)
  await ensureSyncfyTables(env)
  await ensureFinanceTables(env)
  await ensureHouseholdTables(env)

  const credentials = await env.DB.prepare(
    `SELECT * FROM syncfy_credentials WHERE email = ? AND deleted_at IS NULL`
  )
    .bind(email)
    .all<SyncfyCredentialRow>()

  const activeCredentials = credentials.results || []
  for (const credential of activeCredentials) {
    try {
      await deleteSyncfyCredentialForEmail(env, email, credential.syncfy_credential_id)
    } catch (error) {
      console.error('Account deletion: Syncfy credential cleanup failed', credential.syncfy_credential_id, error)
    }
  }

  const syncfyUser = await env.DB.prepare(`SELECT * FROM syncfy_users WHERE email = ?`)
    .bind(email)
    .first<SyncfyUserRow>()

  const transactionDelete = await env.DB.prepare(`DELETE FROM transactions WHERE email = ?`)
    .bind(email)
    .run()

  await env.DB.batch([
    env.DB.prepare(`DELETE FROM cartola_imports WHERE email = ?`).bind(email),
    env.DB.prepare(`DELETE FROM household_invites WHERE inviter_email = ? OR invitee_email = ?`).bind(email, email),
    env.DB.prepare(`DELETE FROM financial_profiles WHERE email = ?`).bind(email),
    env.DB.prepare(`DELETE FROM email_login_challenges WHERE email = ?`).bind(email),
    env.DB.prepare(`DELETE FROM dashboard_sessions WHERE email = ?`).bind(email),
    env.DB.prepare(`DELETE FROM syncfy_errors WHERE email = ?`).bind(email),
    env.DB.prepare(`DELETE FROM syncfy_credentials WHERE email = ?`).bind(email),
    env.DB.prepare(`DELETE FROM leads WHERE email = ?`).bind(email),
    env.DB.prepare(`DELETE FROM users WHERE email = ?`).bind(email),
  ])

  if (syncfyUser?.syncfy_user_id) {
    await env.DB.prepare(
      `DELETE FROM syncfy_webhook_events WHERE syncfy_user_id = ?`
    )
      .bind(syncfyUser.syncfy_user_id)
      .run()
    await env.DB.prepare(`DELETE FROM syncfy_users WHERE email = ?`).bind(email).run()
  }

  return {
    deletedCredentials: activeCredentials.length,
    deletedTransactions: Number(transactionDelete.meta?.changes || 0),
  }
}
