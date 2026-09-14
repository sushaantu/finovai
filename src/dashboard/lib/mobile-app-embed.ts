import type { DashboardPage } from './routing'

export const MOBILE_APP_QUERY = 'app'

export type NativeAppMessage =
  | { type: 'navigate'; page: DashboardPage }
  | { type: 'logout' }

declare global {
  interface Window {
    __finovaiNavigate?: (page: DashboardPage) => void
    ReactNativeWebView?: { postMessage: (data: string) => void }
  }
}

export function isMobileAppEmbed(search = typeof window === 'undefined' ? '' : window.location.search) {
  return new URLSearchParams(search).get(MOBILE_APP_QUERY) === '1'
}

export function chatPageShellClass(embed: boolean) {
  return embed
    ? 'flex min-h-0 w-full flex-col bg-background'
    : 'flex h-[calc(100vh-1.5rem)] min-h-[680px] min-w-0 flex-col bg-background sm:h-[calc(100vh-2.5rem)] lg:h-[calc(100vh-3.5rem)]'
}

export function notifyNativeApp(message: NativeAppMessage) {
  if (typeof window === 'undefined') return
  const rn = window.ReactNativeWebView
  rn?.postMessage(JSON.stringify(message))
}
