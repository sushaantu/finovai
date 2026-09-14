import { test, expect } from 'bun:test'
import {
  DASHBOARD_PAGE_PATHS,
  EMBED_CHROME_CSS,
  buildEmbedBootstrapScript,
  buildEmbedNavigateScript,
} from './embed-bridge'

test('native tabs map onto the dashboard routes', () => {
  expect(DASHBOARD_PAGE_PATHS.inicio).toBe('/dashboard')
  expect(DASHBOARD_PAGE_PATHS.syncfy).toBe('/connect')
  expect(DASHBOARD_PAGE_PATHS.movimientos).toBe('/movements')
  expect(DASHBOARD_PAGE_PATHS.categorias).toBe('/categories')
  expect(DASHBOARD_PAGE_PATHS.ajustes).toBe('/settings')
})

test('embed chrome css hides the web rail and sizes the shell to the webview', () => {
  expect(EMBED_CHROME_CSS).toContain('aside,nav[aria-label="Dashboard"]{display:none!important}')
  expect(EMBED_CHROME_CSS).toContain('--finovai-app-height')
  expect(EMBED_CHROME_CSS).toContain('.finovai-dashboard>div{padding:0!important')
  expect(EMBED_CHROME_CSS).not.toContain('#root{overflow:hidden')
})

test('bootstrap script writes the visible webview height and always refreshes embed css', () => {
  const script = buildEmbedBootstrapScript('true;')
  expect(script).toContain("setAttribute('data-finovai-app','1')")
  expect(script).toContain('--finovai-app-height')
  expect(script).toContain('window.innerHeight')
  expect(script).toContain("getElementById('finovai-app-embed')")
  expect(script).toContain('style.textContent')
  expect(script).toContain('window.__finovaiNavigate')
  expect(script).toContain("typeof window.__finovaiNavigate !== 'function'")
  expect(script).toContain('/connect')
  expect(script).toContain('?app=1')
  expect(script).toContain('PopStateEvent')
})

test('tab presses call the in-page navigator', () => {
  const script = buildEmbedNavigateScript('syncfy')
  expect(script).toContain('window.__finovaiNavigate("syncfy")')
})
