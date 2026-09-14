import { Link, Stack } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'
import { fonts } from '../src/fonts'
import { useTheme } from '../src/theme-context'

export default function NotFoundScreen() {
  const { colors } = useTheme()
  return (
    <>
      <Stack.Screen options={{ title: 'No encontrada', headerShown: true }} />
      <View style={[styles.screen, { backgroundColor: colors.paper }]}>
        <Text style={[styles.title, { color: colors.ink }]}>Esta pantalla no existe.</Text>
        <Link href="/" style={styles.link}>
          <Text style={[styles.linkText, { color: colors.accent }]}>Volver al chat</Text>
        </Link>
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  title: { fontFamily: fonts.semibold, fontSize: 18 },
  link: { padding: 8 },
  linkText: { fontFamily: fonts.semibold, fontSize: 16 },
})
