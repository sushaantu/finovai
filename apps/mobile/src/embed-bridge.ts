export const DASHBOARD_PAGE_PATHS = {
  inicio: '/dashboard',
  syncfy: '/connect',
  movimientos: '/movements',
  categorias: '/categories',
  analisis: '/analysis',
  ajustes: '/settings',
} as const

export type DashboardPageId = keyof typeof DASHBOARD_PAGE_PATHS

export const EMBED_CHROME_CSS = [
  ':root{--finovai-app-height:100%}',
  'html,body,#root{height:var(--finovai-app-height)!important;margin:0!important;background:#f7fbff!important}',
  '#root{overflow-y:auto;-webkit-overflow-scrolling:touch}',
  'aside,nav[aria-label="Dashboard"]{display:none!important}',
  '.finovai-dashboard>div{padding:0!important}',
  '.finovai-dashboard>div>div{max-width:none!important;border-radius:0!important;border:0!important;box-shadow:none!important;min-height:var(--finovai-app-height)!important}',
  '.min-h-\\[680px\\],[data-finovai-chat-shell]{height:var(--finovai-app-height)!important;min-height:0!important;max-height:var(--finovai-app-height)!important;display:flex!important;flex-direction:column!important}',
].join('')

export function buildEmbedBootstrapScript(sessionJs: string) {
  const paths = JSON.stringify(DASHBOARD_PAGE_PATHS)
  return `${sessionJs}
(() => {
  try {
    document.documentElement.setAttribute('data-finovai-app','1');
    const applyHeight = () => {
      document.documentElement.style.setProperty('--finovai-app-height', window.innerHeight + 'px');
    };
    applyHeight();
    window.addEventListener('resize', applyHeight);
    window.visualViewport && window.visualViewport.addEventListener('resize', applyHeight);
    let style = document.getElementById('finovai-app-embed');
    if (!style) {
      style = document.createElement('style');
      style.id = 'finovai-app-embed';
      (document.head || document.documentElement).appendChild(style);
    }
    style.textContent = ${JSON.stringify(EMBED_CHROME_CSS)};
    const paths = ${paths};
    if (typeof window.__finovaiNavigate !== 'function') {
      window.__finovaiNavigate = function(page) {
        const path = paths[page];
        if (!path) return;
        const next = path + '?app=1';
        if (window.location.pathname + window.location.search === next) return;
        window.history.pushState({}, '', next);
        window.dispatchEvent(new PopStateEvent('popstate'));
      };
    }
  } catch {}
})();
true;`
}

export function buildEmbedNavigateScript(page: DashboardPageId) {
  return `window.__finovaiNavigate && window.__finovaiNavigate(${JSON.stringify(page)}); true;`
}
