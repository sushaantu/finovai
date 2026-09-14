import { Platform } from 'react-native'
import * as SecureStore from 'expo-secure-store'
import type { ColorScheme } from './theme'

const THEME_KEY = 'finovai.theme'

function webStorage(): Storage | undefined {
  try {
    return typeof localStorage === 'undefined' ? undefined : localStorage
  } catch {
    return undefined
  }
}

export async function loadColorScheme(): Promise<ColorScheme> {
  try {
    const value = Platform.OS === 'web'
      ? webStorage()?.getItem(THEME_KEY)
      : await SecureStore.getItemAsync(THEME_KEY)
    return value === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

export async function saveColorScheme(scheme: ColorScheme) {
  try {
    if (Platform.OS === 'web') {
      webStorage()?.setItem(THEME_KEY, scheme)
      return
    }
    await SecureStore.setItemAsync(THEME_KEY, scheme)
  } catch {
    // Theme preference is local-only.
  }
}
