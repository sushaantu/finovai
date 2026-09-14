import { SESSION_EMAIL_KEY, SESSION_SECRET_KEY } from '@finovai/core'
import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react'
import { Platform, StyleSheet, Text, View } from 'react-native'
import { WebView, type WebViewMessageEvent } from 'react-native-webview'
import { WEB_ORIGIN } from './config'
import {
  buildEmbedBootstrapScript,
  buildEmbedNavigateScript,
  type DashboardPageId,
} from './embed-bridge'
import { fonts } from './fonts'
import { sessionStore } from './session'
import { useSession } from './session-context'
import { useTheme } from './theme-context'

export type { DashboardPageId }

export interface DashboardWebViewHandle {
  navigate: (page: DashboardPageId) => void
}

interface DashboardWebViewProps {
  path?: '/dashboard' | '/connect'
  onNavigate?: (page: DashboardPageId) => void
}

const PAGE_IDS = new Set<DashboardPageId>(['inicio', 'syncfy', 'movimientos', 'categorias', 'analisis', 'ajustes'])

export const DashboardWebView = forwardRef<DashboardWebViewHandle, DashboardWebViewProps>(
  function DashboardWebView({ path = '/connect', onNavigate }, ref) {
    const { colors } = useTheme()
    const webViewRef = useRef<WebView>(null)
    const pendingPage = useRef<DashboardPageId | null>(null)
    const { signOut } = useSession()
    const email = sessionStore.getEmail()
    const secret = sessionStore.getSecret()
    const uri = `${WEB_ORIGIN}${path}?app=1`
    const injected = useMemo(() => {
      const session = email && secret
        ? `(() => {
        try {
          localStorage.setItem(${JSON.stringify(SESSION_EMAIL_KEY)}, ${JSON.stringify(email)});
          localStorage.setItem(${JSON.stringify(SESSION_SECRET_KEY)}, ${JSON.stringify(secret)});
        } catch {}
      })();`
        : 'true;'
      return buildEmbedBootstrapScript(session)
    }, [email, secret])

    const injectNavigate = (page: DashboardPageId) => {
      webViewRef.current?.injectJavaScript(buildEmbedNavigateScript(page))
    }

    useImperativeHandle(ref, () => ({
      navigate: (page) => {
        pendingPage.current = page
        injectNavigate(page)
      },
    }))

    const onMessage = (event: WebViewMessageEvent) => {
      try {
        const message = JSON.parse(event.nativeEvent.data) as { type?: string; page?: string }
        if (message.type === 'logout') {
          signOut()
          return
        }
        if (message.type === 'navigate' && message.page && PAGE_IDS.has(message.page as DashboardPageId)) {
          onNavigate?.(message.page as DashboardPageId)
        }
      } catch {
        // Widget messages are ignored.
      }
    }

    if (!email || !secret) {
      return (
        <View style={[styles.center, { backgroundColor: colors.paper }]}>
          <Text style={[styles.empty, { color: colors.muted }]}>Inicia sesión otra vez para continuar.</Text>
        </View>
      )
    }

    if (Platform.OS === 'web') {
      return (
        <View style={[styles.center, { backgroundColor: colors.paper }]}>
          <Text style={[styles.title, { color: colors.ink }]}>Abre el app en iOS o Android</Text>
          <Text style={[styles.empty, { color: colors.muted }]}>
            La conexión bancaria usa un WebView nativo. En la terminal de Expo presiona i (simulador) o a (emulador), o escanea el QR con Expo Go.
          </Text>
        </View>
      )
    }

    return (
      <WebView
        ref={webViewRef}
        source={{ uri }}
        originWhitelist={['*']}
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
        javaScriptEnabled
        domStorageEnabled
        automaticallyAdjustContentInsets={false}
        contentInsetAdjustmentBehavior="never"
        scrollEnabled
        bounces={false}
        nestedScrollEnabled
        setSupportMultipleWindows={true}
        injectedJavaScriptBeforeContentLoaded={injected}
        onMessage={onMessage}
        containerStyle={[styles.webview, { backgroundColor: colors.paper }]}
        style={[styles.webview, { backgroundColor: colors.paper }]}
        onLoadEnd={() => {
          webViewRef.current?.injectJavaScript(buildEmbedBootstrapScript('true;'))
          if (pendingPage.current) injectNavigate(pendingPage.current)
        }}
        onNavigationStateChange={(nav) => {
          try {
            const next = new URL(nav.url)
            const origin = new URL(WEB_ORIGIN)
            if (next.origin === origin.origin && (next.pathname === '/' || next.pathname === '')) {
              signOut()
            }
          } catch {
            // Ignore malformed navigations from the widget.
          }
        }}
      />
    )
  }
)

const styles = StyleSheet.create({
  webview: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  title: { fontFamily: fonts.semibold, fontSize: 20, textAlign: 'center' },
  empty: { fontFamily: fonts.regular, fontSize: 16, textAlign: 'center', lineHeight: 22 },
})
