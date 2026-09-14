import { test, expect } from 'bun:test'
import {
  SESSION_EMAIL_KEY,
  SESSION_SECRET_KEY,
  createCachedSessionStore,
  type AsyncKv,
} from './src/session'

function memoryKv(seed: Record<string, string> = {}): AsyncKv & { data: Map<string, string> } {
  const data = new Map(Object.entries(seed))
  return {
    data,
    getItem: async (key) => data.get(key) ?? null,
    setItem: async (key, value) => {
      data.set(key, value)
    },
    removeItem: async (key) => {
      data.delete(key)
    },
  }
}

test('session keys match the web localStorage contract', () => {
  expect(SESSION_EMAIL_KEY).toBe('finovai_signup_email')
  expect(SESSION_SECRET_KEY).toBe('finovai_dashboard_secret')
})

test('hydrate loads email only when both email and secret exist', async () => {
  const store = createCachedSessionStore(memoryKv({
    [SESSION_EMAIL_KEY]: 'a@b.co',
    [SESSION_SECRET_KEY]: 'secret-1',
  }))
  expect(store.getEmail()).toBeNull()
  await store.hydrate()
  expect(store.getEmail()).toBe('a@b.co')
  expect(store.getSecret()).toBe('secret-1')
})

test('hydrate without a secret does not expose an email', async () => {
  const store = createCachedSessionStore(memoryKv({
    [SESSION_EMAIL_KEY]: 'a@b.co',
  }))
  await store.hydrate()
  expect(store.getEmail()).toBeNull()
})

test('set writes both keys and makes getEmail available', async () => {
  const kv = memoryKv()
  const store = createCachedSessionStore(kv)
  store.set('a@b.co', 'secret-2')
  expect(store.getEmail()).toBe('a@b.co')
  await Promise.resolve()
  expect(kv.data.get(SESSION_EMAIL_KEY)).toBe('a@b.co')
  expect(kv.data.get(SESSION_SECRET_KEY)).toBe('secret-2')
})

test('set without a secret keeps the previous secret', async () => {
  const store = createCachedSessionStore(memoryKv())
  store.set('a@b.co', 'secret-2')
  store.set('a@b.co')
  expect(store.getSecret()).toBe('secret-2')
})

test('clear wipes memory and the backing store', async () => {
  const kv = memoryKv({
    [SESSION_EMAIL_KEY]: 'a@b.co',
    [SESSION_SECRET_KEY]: 'secret-1',
  })
  const store = createCachedSessionStore(kv)
  await store.hydrate()
  store.clear()
  expect(store.getEmail()).toBeNull()
  expect(store.getSecret()).toBeNull()
  await Promise.resolve()
  expect(kv.data.size).toBe(0)
})
