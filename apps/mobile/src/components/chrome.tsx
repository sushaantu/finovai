import { type ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Lock } from 'lucide-react-native'
import { fonts } from '../fonts'
import { useTheme } from '../theme-context'

export function Screen({ children }: { children: ReactNode }) {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  return (
    <View style={[styles.screen, { backgroundColor: colors.paper, paddingTop: insets.top }]}>
      {children}
    </View>
  )
}

export function ScreenHeader({
  title,
  kicker,
  subtitle,
  meta,
  right,
}: {
  title: string
  kicker?: string
  subtitle?: string
  meta?: ReactNode
  right?: ReactNode
}) {
  const { colors } = useTheme()
  return (
    <View style={[styles.header, { borderBottomColor: colors.line }]}>
      {kicker ? (
        <Text style={[styles.kicker, { color: colors.muted }]}>{kicker}</Text>
      ) : null}
      <View style={styles.titleRow}>
        <Text style={[styles.title, { color: colors.ink }]}>{title}</Text>
        {right ? <View style={styles.right}>{right}</View> : null}
      </View>
      {meta}
      {subtitle ? (
        <Text style={[styles.subtitle, { color: colors.muted }]}>{subtitle}</Text>
      ) : null}
    </View>
  )
}

export function ReadOnlyBadge() {
  const { colors } = useTheme()
  return (
    <View style={[styles.badge, { borderColor: colors.border }]}>
      <Lock size={12} color={colors.muted} strokeWidth={2} />
      <Text style={[styles.badgeLabel, { color: colors.muted }]}>Solo lectura</Text>
    </View>
  )
}

export function TrustFooter({ label = 'Solo lectura · FinovAI nunca mueve tu dinero' }: { label?: string }) {
  const { colors } = useTheme()
  return (
    <View style={styles.trust}>
      <Lock size={13} color={colors.muted} strokeWidth={2} />
      <Text style={[styles.trustLabel, { color: colors.muted }]}>{label}</Text>
    </View>
  )
}

export function SectionLabel({ children }: { children: string }) {
  const { colors } = useTheme()
  return <Text style={[styles.section, { color: colors.muted }]}>{children}</Text>
}

export function Hairline() {
  const { colors } = useTheme()
  return <View style={[styles.hairline, { backgroundColor: colors.line }]} />
}

export function Chip({
  label,
  onPress,
  trailing,
}: {
  label: string
  onPress?: () => void
  trailing?: ReactNode
}) {
  const { colors } = useTheme()
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.chip,
        { borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Text style={[styles.chipLabel, { color: colors.body }]} numberOfLines={1}>{label}</Text>
      {trailing}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    paddingLeft: 20,
    paddingRight: __DEV__ ? 64 : 20,
    paddingTop: 6,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 6,
  },
  kicker: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    letterSpacing: 1.2,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  title: { fontFamily: fonts.displayExtraBold, fontSize: 26, letterSpacing: -0.5, flexShrink: 1 },
  right: { flexShrink: 0, maxWidth: '58%' },
  subtitle: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderRadius: 999,
    paddingLeft: 9,
    paddingRight: 11,
    paddingVertical: 6,
    flexShrink: 0,
  },
  badgeLabel: { fontFamily: fonts.semibold, fontSize: 12 },
  trust: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingVertical: 8 },
  trustLabel: { fontFamily: fonts.medium, fontSize: 12 },
  section: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  hairline: { height: StyleSheet.hairlineWidth },
  chip: {
    borderWidth: 1.5,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
  },
  chipLabel: { fontFamily: fonts.medium, fontSize: 13 },
})
