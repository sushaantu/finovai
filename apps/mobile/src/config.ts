const DEFAULT_ORIGIN = 'https://finov.ai'

export const API_ORIGIN = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') || DEFAULT_ORIGIN
export const WEB_ORIGIN = process.env.EXPO_PUBLIC_WEB_URL?.replace(/\/$/, '') || API_ORIGIN
