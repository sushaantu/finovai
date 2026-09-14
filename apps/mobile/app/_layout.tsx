import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { FinovaiCoreProvider } from '@finovai/core/react'
import { requireOptionalNativeModule } from 'expo'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useFonts } from 'expo-font'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect } from 'react'
import { ActivityIndicator, NativeModules, View } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { apiClient } from '../src/api'
import { fontMap } from '../src/fonts'
import { SessionProvider, useSession } from '../src/session-context'
import { ThemeProvider, useTheme } from '../src/theme-context'

SplashScreen.preventAutoHideAsync().catch(() => {})

function hideExpoToolsButton() {
  const prefs = requireOptionalNativeModule('DevMenuPreferences')
    || NativeModules.DevMenuPreferences
    || NativeModules.ExpoDevMenu
  void prefs?.setPreferencesAsync?.({ showFloatingActionButton: false })
  prefs?.setToolsButtonVisible?.(false)
  NativeModules.ExpoDevMenu?.setToolsButtonVisible?.(false)
}

hideExpoToolsButton()

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
    mutations: { retry: 0 },
  },
})

export default function RootLayout() {
  const [fontsLoaded] = useFonts(fontMap)

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync().catch(() => {})
    hideExpoToolsButton()
  }, [fontsLoaded])

  return (
    <QueryClientProvider client={queryClient}>
      <FinovaiCoreProvider client={apiClient}>
        <SessionProvider>
          <ThemeProvider>
            <SafeAreaProvider>
              <ThemedStatusBar />
              {fontsLoaded ? <RootNav /> : <BootScreen />}
            </SafeAreaProvider>
          </ThemeProvider>
        </SessionProvider>
      </FinovaiCoreProvider>
    </QueryClientProvider>
  )
}

function ThemedStatusBar() {
  const { scheme } = useTheme()
  return <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
}

function BootScreen() {
  const { colors } = useTheme()
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.paper }}>
      <ActivityIndicator color={colors.accent} />
    </View>
  )
}

function RootNav() {
  const { ready, email } = useSession()
  const { colors } = useTheme()

  if (!ready) return <BootScreen />

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper } }}>
      <Stack.Screen name="index" />
      <Stack.Protected guard={!email}>
        <Stack.Screen name="login" />
      </Stack.Protected>
      <Stack.Protected guard={!!email}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="conectar-widget" options={{ presentation: 'modal', headerShown: false }} />
      </Stack.Protected>
    </Stack>
  )
}
