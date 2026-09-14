import type { AsyncKv } from '@finovai/core'

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export function createLocalStorageKv(storage: StorageLike | undefined): AsyncKv {
  return {
    getItem: async (key) => storage?.getItem(key) ?? null,
    setItem: async (key, value) => {
      storage?.setItem(key, value)
    },
    removeItem: async (key) => {
      storage?.removeItem(key)
    },
  }
}
