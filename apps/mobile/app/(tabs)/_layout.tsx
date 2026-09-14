import { Redirect, Tabs } from 'expo-router'
import { StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Bot, ChartPie, Landmark, ReceiptText, Settings } from 'lucide-react-native'
import { fonts } from '../../src/fonts'
import { useFinance } from '../../src/use-finance'
import { useSession } from '../../src/session-context'
import { useTheme } from '../../src/theme-context'

export default function TabLayout() {
  const { email } = useSession()
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  const finance = useFinance()
  if (!email) return <Redirect href="/login" />

  const icon = (Icon: typeof Bot, focused: boolean) => (
    <Icon size={24} color={focused ? colors.accentBright : colors.faint} strokeWidth={2} />
  )

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accentBright,
        tabBarInactiveTintColor: colors.faint,
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 10, lineHeight: 12 },
        tabBarStyle: {
          backgroundColor: colors.paper,
          borderTopColor: colors.line,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: 58 + insets.bottom,
          paddingTop: 8,
          paddingBottom: Math.max(insets.bottom, 8),
        },
        sceneStyle: { backgroundColor: colors.paper },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Chat',
          tabBarIcon: ({ focused }) => icon(Bot, focused),
        }}
      />
      <Tabs.Screen
        name="conectar"
        options={{
          title: 'Conectar',
          tabBarBadge: finance.hasConnectedInstitution ? undefined : '',
          tabBarBadgeStyle: finance.hasConnectedInstitution
            ? undefined
            : { backgroundColor: colors.accent, minWidth: 8, height: 8, borderRadius: 4 },
          tabBarIcon: ({ focused }) => icon(Landmark, focused),
        }}
      />
      <Tabs.Screen
        name="movimientos"
        options={{
          title: 'Movimientos',
          tabBarIcon: ({ focused }) => icon(ReceiptText, focused),
        }}
      />
      <Tabs.Screen
        name="categorias"
        options={{
          title: 'Categorías',
          tabBarIcon: ({ focused }) => icon(ChartPie, focused),
        }}
      />
      <Tabs.Screen
        name="ajustes"
        options={{
          title: 'Ajustes',
          tabBarIcon: ({ focused }) => icon(Settings, focused),
        }}
      />
    </Tabs>
  )
}
