import { Platform } from 'react-native'
import * as SecureStore from 'expo-secure-store'
import { createCachedSessionStore, type AsyncKv } from '@finovai/core'
import { createLocalStorageKv } from './local-kv'

const nativeKv: AsyncKv = {
  getItem: (key) => SecureStore.getItemAsync(key),
  setItem: (key, value) => SecureStore.setItemAsync(key, value),
  removeItem: (key) => SecureStore.deleteItemAsync(key),
}

function webStorage(): Storage | undefined {
  try {
    return typeof localStorage === 'undefined' ? undefined : localStorage
  } catch {
    return undefined
  }
}

export const sessionStore = createCachedSessionStore(
  Platform.OS === 'web' ? createLocalStorageKv(webStorage()) : nativeKv
)
