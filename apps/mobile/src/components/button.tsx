import { type ReactNode } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { fonts } from '../fonts'
import { useTheme } from '../theme-context'

interface GradientButtonProps {
  label: string
  onPress: () => void
  icon?: ReactNode
  disabled?: boolean
  busy?: boolean
}

export function GradientButton({ label, onPress, icon, disabled, busy }: GradientButtonProps) {
  const { colors } = useTheme()
  return (
    <Pressable onPress={onPress} disabled={disabled || busy} style={({ pressed }) => ({ opacity: pressed || disabled ? 0.7 : 1 })}>
      <View style={[styles.edge, { backgroundColor: colors.buttonEdge }]}>
        <LinearGradient colors={[...colors.gradient]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.fill}>
          {busy ? <ActivityIndicator color={colors.onAccent} /> : (
            <View style={styles.row}>
              {icon}
              <Text style={styles.label}>{label}</Text>
            </View>
          )}
        </LinearGradient>
      </View>
    </Pressable>
  )
}

interface OutlineButtonProps {
  label: string
  onPress: () => void
  tone?: 'default' | 'danger'
  disabled?: boolean
}

export function OutlineButton({ label, onPress, tone = 'default', disabled }: OutlineButtonProps) {
  const { colors } = useTheme()
  const color = tone === 'danger' ? colors.expense : colors.ink
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.outline,
        { borderColor: tone === 'danger' ? colors.expense : colors.border, opacity: pressed || disabled ? 0.7 : 1 },
      ]}
    >
      <Text style={[styles.outlineLabel, { color }]}>{label}</Text>
    </Pressable>
  )
}

export function DangerButton({
  label,
  onPress,
  busy,
  disabled,
}: {
  label: string
  onPress: () => void
  busy?: boolean
  disabled?: boolean
}) {
  const { colors } = useTheme()
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || busy}
      style={({ pressed }) => [
        styles.danger,
        { backgroundColor: colors.expense, opacity: pressed || disabled ? 0.7 : 1 },
      ]}
    >
      {busy ? <ActivityIndicator color={colors.onAccent} /> : (
        <Text style={[styles.label, { color: colors.onAccent }]}>{label}</Text>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  edge: { borderRadius: 999, paddingBottom: 4 },
  fill: {
    minHeight: 56,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { color: '#FFFFFF', fontFamily: fonts.semibold, fontSize: 17 },
  outline: {
    minHeight: 52,
    borderRadius: 999,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineLabel: { fontFamily: fonts.semibold, fontSize: 16 },
  danger: {
    minHeight: 56,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
})
