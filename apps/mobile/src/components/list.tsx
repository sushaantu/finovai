import { type ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { ChevronRight } from 'lucide-react-native'
import { fonts } from '../fonts'
import { markInitials } from '../format'
import { markColor } from '../finance'
import { useTheme } from '../theme-context'

export function LetterMark({ name, label, size = 40 }: { name: string; label?: string; size?: number }) {
  const text = label || markInitials(name)
  return (
    <View style={[
      styles.mark,
      { width: size, height: size, borderRadius: size / 2, backgroundColor: markColor(name) },
    ]}
    >
      <Text style={[styles.markLabel, { fontSize: text.length > 1 ? 11 : 15 }]}>{text}</Text>
    </View>
  )
}

export function SettingsRow({
  label,
  value,
  subtitle,
  onPress,
  trailing,
}: {
  label: string
  value?: string
  subtitle?: string
  onPress?: () => void
  trailing?: ReactNode
}) {
  const { colors } = useTheme()
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.row, { opacity: pressed && onPress ? 0.7 : 1 }]}
    >
      <View style={styles.copy}>
        <Text style={[styles.label, { color: colors.ink }]}>{label}</Text>
        {subtitle ? <Text style={[styles.subtitle, { color: colors.muted }]}>{subtitle}</Text> : null}
      </View>
      <View style={styles.trailing}>
        {value ? <Text style={[styles.value, { color: colors.muted }]}>{value}</Text> : null}
        {trailing}
        {onPress && !trailing ? <ChevronRight size={18} color={colors.faint} /> : null}
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  mark: { alignItems: 'center', justifyContent: 'center' },
  markLabel: { color: '#FFFFFF', fontFamily: fonts.bold },
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 12,
  },
  copy: { flex: 1, gap: 3 },
  label: { fontFamily: fonts.semibold, fontSize: 16 },
  subtitle: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 },
  trailing: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  value: { fontFamily: fonts.medium, fontSize: 15 },
})
