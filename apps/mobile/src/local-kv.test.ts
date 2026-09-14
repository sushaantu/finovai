import { test, expect } from 'bun:test'
import { createLocalStorageKv } from './local-kv'

function memoryStorage(seed: Record<string, string> = {}) {
  const data = new Map(Object.entries(seed))
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value)
    },
    removeItem: (key: string) => {
      data.delete(key)
    },
  }
}

test('local kv reads and writes through the backing storage', async () => {
  const storage = memoryStorage({ a: '1' })
  const kv = createLocalStorageKv(storage)
  expect(await kv.getItem('a')).toBe('1')
  await kv.setItem('b', '2')
  expect(storage.data.get('b')).toBe('2')
  await kv.removeItem('a')
  expect(await kv.getItem('a')).toBeNull()
})

test('local kv is a no-op when storage is missing', async () => {
  const kv = createLocalStorageKv(undefined)
  expect(await kv.getItem('a')).toBeNull()
  await kv.setItem('a', '1')
  await kv.removeItem('a')
})
