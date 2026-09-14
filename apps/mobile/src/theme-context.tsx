import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { dark, light, type ColorScheme, type Theme } from './theme'
import { loadColorScheme, saveColorScheme } from './theme-store'

interface ThemeValue {
  colors: Theme
  scheme: ColorScheme
  setScheme: (scheme: ColorScheme) => void
}

const ThemeContext = createContext<ThemeValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [scheme, setSchemeState] = useState<ColorScheme>('dark')

  useEffect(() => {
    let cancelled = false
    loadColorScheme().then((next) => {
      if (!cancelled) setSchemeState(next)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const value = useMemo<ThemeValue>(() => ({
    colors: scheme === 'light' ? light : dark,
    scheme,
    setScheme: (next) => {
      setSchemeState(next)
      void saveColorScheme(next)
    },
  }), [scheme])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeValue {
  const value = useContext(ThemeContext)
  if (!value) throw new Error('ThemeProvider missing')
  return value
}
