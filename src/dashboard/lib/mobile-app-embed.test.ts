import { test, expect } from 'bun:test'
import { chatPageShellClass, isMobileAppEmbed, MOBILE_APP_QUERY } from './mobile-app-embed'

test('embed flag is only app=1', () => {
  expect(MOBILE_APP_QUERY).toBe('app')
  expect(isMobileAppEmbed('?app=1')).toBe(true)
  expect(isMobileAppEmbed('?app=1&x=2')).toBe(true)
  expect(isMobileAppEmbed('?app=true')).toBe(false)
  expect(isMobileAppEmbed('')).toBe(false)
  expect(isMobileAppEmbed('?preview=dashboard')).toBe(false)
})

test('embedded chat fills the webview instead of a desktop viewport', () => {
  expect(chatPageShellClass(true)).toBe('flex min-h-0 w-full flex-col bg-background')
  expect(chatPageShellClass(false)).toContain('min-h-[680px]')
  expect(chatPageShellClass(false)).toContain('h-[calc(100vh-1.5rem)]')
})
