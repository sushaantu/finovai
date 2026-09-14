import { LinearGradient } from 'expo-linear-gradient'
import { StyleSheet, Text, View } from 'react-native'
import { fonts } from '../fonts'
import { formatMerchantName, formatMxn } from '../format'
import { useTheme } from '../theme-context'

export function ProportionBar({
  value,
  max,
  color,
  height = 10,
  gradient = false,
}: {
  value: number
  max: number
  color?: string
  height?: number
  gradient?: boolean
}) {
  const { colors } = useTheme()
  const width = max > 0 ? Math.max(8, Math.round((value / max) * 100)) : 0
  return (
    <View style={[styles.track, { height, backgroundColor: colors.track }]}>
      {gradient ? (
        <LinearGradient
          colors={[...colors.gradient]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={[styles.fill, { width: `${width}%`, height }]}
        />
      ) : (
        <View style={[styles.fill, { width: `${width}%`, height, backgroundColor: color || colors.bar }]} />
      )}
    </View>
  )
}

export function MerchantBars({ items }: { items: Array<{ name: string; amount: number }> }) {
  const { colors } = useTheme()
  const max = items[0]?.amount || 1
  return (
    <View style={styles.stack}>
      {items.map((item, index) => (
        <View key={item.name} style={styles.row}>
          <View style={styles.labelRow}>
            <Text style={[styles.name, { color: index === 0 ? colors.body : colors.soft }]}>{formatMerchantName(item.name)}</Text>
            <Text style={[styles.amount, { color: index === 0 ? colors.body : colors.muted }]}>{formatMxn(item.amount)}</Text>
          </View>
          <ProportionBar value={item.amount} max={max} color={index === 0 ? colors.bar : colors.barMuted} />
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  track: { borderRadius: 999, overflow: 'hidden', width: '100%' },
  fill: { borderRadius: 999 },
  stack: { gap: 9 },
  row: { gap: 5 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  name: { fontFamily: fonts.medium, fontSize: 13 },
  amount: { fontFamily: fonts.displaySemibold, fontSize: 13 },
})
