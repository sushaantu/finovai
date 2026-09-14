import { expect, test } from 'bun:test'
import worker from './index'
import { createTestDb, loadSchema } from './lib/test-d1'
import { getOrCreateUserByEmail } from './lib/db'

const SCHEMA_SQL = await loadSchema()

function createEnv(environment = 'test', overrides: Record<string, unknown> = {}) {
  const { db } = createTestDb(SCHEMA_SQL)
  return {
    DB: db,
    ENVIRONMENT: environment,
    ...overrides,
  }
}

test('DELETE /api/account rejects an invalid email', async () => {
  const env = createEnv()
  const response = await worker.fetch(new Request('http://local.test/api/account', {
    method: 'DELETE',
    body: JSON.stringify({ email: 'not-an-email' }),
  }), env)
  expect(response.status).toBe(400)
})

test('DELETE /api/account removes the user, movements, banks, and session', async () => {
  const env = createEnv()
  await getOrCreateUserByEmail(env.DB, 'user@example.com')
  await worker.fetch(new Request('http://local.test/api/signup', {
    method: 'POST',
    body: JSON.stringify({ email: 'user@example.com' }),
  }), env)
  await worker.fetch(new Request('http://local.test/api/profile', {
    method: 'PATCH',
    body: JSON.stringify({ email: 'user@example.com', monthlyIncome: 32000, monthlyBudget: 20000 }),
  }), env)
  await worker.fetch(new Request('http://local.test/api/transactions/manual', {
    method: 'POST',
    body: JSON.stringify({
      email: 'user@example.com',
      date: '2026-09-01',
      type: 'expense',
      amount: '120',
      currency: 'MXN',
      category: 'Comida fuera',
      description: 'Tacos',
      merchant: 'Taqueria',
      notes: '',
    }),
  }), env)
  await worker.fetch(new Request('http://local.test/api/household/invite', {
    method: 'POST',
    body: JSON.stringify({ email: 'user@example.com', spouseEmail: 'pareja@example.com' }),
  }), env)
  await env.DB.prepare(
    `INSERT INTO syncfy_users (email, syncfy_user_id, syncfy_external_id, created_at)
     VALUES (?, ?, ?, datetime('now'))`
  ).bind('user@example.com', 'local_user_1', 'finovai:user:1:v1').run()
  await env.DB.prepare(
    `INSERT INTO syncfy_credentials (
      id, email, syncfy_user_id, syncfy_credential_id, site_name, state, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`
  ).bind('cred-row-1', 'user@example.com', 'local_user_1', 'cred-1', 'BBVA', 'ready').run()

  const response = await worker.fetch(new Request('http://local.test/api/account', {
    method: 'DELETE',
    body: JSON.stringify({ email: 'USER@Example.com' }),
  }), env)
  const body = await response.json() as {
    success?: boolean
    email?: string
    message?: string
    deletedTransactions?: number
  }

  expect(response.status).toBe(200)
  expect(body).toMatchObject({
    success: true,
    email: 'user@example.com',
    message: 'Cuenta eliminada.',
  })
  expect(body.deletedTransactions).toBeGreaterThan(0)

  expect(await env.DB.prepare('SELECT email FROM users WHERE email = ?').bind('user@example.com').first()).toBeNull()
  expect(await env.DB.prepare('SELECT email FROM financial_profiles WHERE email = ?').bind('user@example.com').first()).toBeNull()
  expect(await env.DB.prepare('SELECT id FROM transactions WHERE email = ?').bind('user@example.com').first()).toBeNull()
  expect(await env.DB.prepare('SELECT email FROM dashboard_sessions WHERE email = ?').bind('user@example.com').first()).toBeNull()
  expect(await env.DB.prepare('SELECT email FROM leads WHERE email = ?').bind('user@example.com').first()).toBeNull()
  expect(await env.DB.prepare('SELECT email FROM syncfy_users WHERE email = ?').bind('user@example.com').first()).toBeNull()
  expect(await env.DB.prepare('SELECT id FROM syncfy_credentials WHERE email = ?').bind('user@example.com').first()).toBeNull()
  expect(await env.DB.prepare('SELECT id FROM household_invites WHERE inviter_email = ?').bind('user@example.com').first()).toBeNull()

  const signup = await worker.fetch(new Request('http://local.test/api/signup', {
    method: 'POST',
    body: JSON.stringify({ email: 'user@example.com' }),
  }), env)
  expect(signup.status).toBe(200)
})

test('production account deletion requires the dashboard session', async () => {
  const env = createEnv('production')
  const signupResponse = await worker.fetch(new Request('http://local.test/api/signup', {
    method: 'POST',
    body: JSON.stringify({ email: 'user@example.com' }),
  }), env)
  const signup = await signupResponse.json() as { clientSecret?: string }
  expect(signup.clientSecret).toBeTruthy()

  const blocked = await worker.fetch(new Request('http://local.test/api/account', {
    method: 'DELETE',
    body: JSON.stringify({ email: 'user@example.com' }),
  }), env)
  expect(blocked.status).toBe(401)

  const allowed = await worker.fetch(new Request('http://local.test/api/account', {
    method: 'DELETE',
    body: JSON.stringify({ email: 'user@example.com' }),
    headers: { 'x-finovai-dashboard-secret': signup.clientSecret || '' },
  }), env)
  expect(allowed.status).toBe(200)
  expect(await env.DB.prepare('SELECT email FROM users WHERE email = ?').bind('user@example.com').first()).toBeNull()
})
