import { buildAuthHeaders, createApiClient } from '@finovai/core'
import { API_ORIGIN } from './config'
import { sessionStore } from './session'

let onUnauthorized = () => {}

export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler
}

export const apiClient = createApiClient({
  baseUrl: API_ORIGIN,
  getAuthHeaders: () => buildAuthHeaders(sessionStore),
  onUnauthorized: () => {
    sessionStore.clear()
    onUnauthorized()
  },
})
