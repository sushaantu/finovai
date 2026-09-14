export const DASHBOARD_SECRET_HEADER = 'X-FinovAI-Dashboard-Secret'

export const SESSION_EMAIL_KEY = 'finovai_signup_email'
export const SESSION_SECRET_KEY = 'finovai_dashboard_secret'

export interface SessionStore {
  getEmail(): string | null
  getSecret(): string | null
  set(email: string, clientSecret?: string | null): void
  clear(): void
}

export interface CachedSessionStore extends SessionStore {
  hydrate(): Promise<void>
}

export interface AsyncKv {
  getItem(key: string): Promise<string | null>
  setItem(key: string, value: string): Promise<void>
  removeItem(key: string): Promise<void>
}

export function buildAuthHeaders(store: SessionStore): Record<string, string> {
  const secret = store.getSecret()
  return secret ? { [DASHBOARD_SECRET_HEADER]: secret } : {}
}

/** Sync SessionStore over async storage (SecureStore, AsyncStorage). */
export function createCachedSessionStore(kv: AsyncKv): CachedSessionStore {
  let email: string | null = null
  let secret: string | null = null

  return {
    async hydrate() {
      const [nextEmail, nextSecret] = await Promise.all([
        kv.getItem(SESSION_EMAIL_KEY),
        kv.getItem(SESSION_SECRET_KEY),
      ])
      email = nextEmail
      secret = nextSecret
    },
    getEmail() {
      return email && secret ? email : null
    },
    getSecret() {
      return secret
    },
    set(nextEmail, clientSecret) {
      email = nextEmail
      if (clientSecret) secret = clientSecret
      void kv.setItem(SESSION_EMAIL_KEY, nextEmail)
      if (clientSecret) void kv.setItem(SESSION_SECRET_KEY, clientSecret)
    },
    clear() {
      email = null
      secret = null
      void kv.removeItem(SESSION_EMAIL_KEY)
      void kv.removeItem(SESSION_SECRET_KEY)
    },
  }
}
