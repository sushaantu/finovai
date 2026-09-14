import { useMemo, useState } from 'react'
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import { ChevronDown } from 'lucide-react-native'
import { Hairline, Screen, ScreenHeader } from '../../src/components/chrome'
import { LetterMark } from '../../src/components/list'
import { SheetModal } from '../../src/components/sheet'
import { formatMerchantName, formatMonthChip, formatMonthKicker, formatRelativeDate, formatSignedMxn } from '../../src/format'
import { fonts } from '../../src/fonts'
import { useTheme } from '../../src/theme-context'
import { useFinance } from '../../src/use-finance'

export default function MovimientosScreen() {
  const { colors } = useTheme()
  const finance = useFinance()
  const months = useMemo(() => {
    const unique = [...new Set(finance.transactions.map((item) => item.date.slice(0, 7)).filter(Boolean))].sort().reverse()
    return unique.length ? unique : [finance.summary.month]
  }, [finance.summary.month, finance.transactions])
  const [month, setMonth] = useState(months[0])
  const [picker, setPicker] = useState(false)
  const selected = months.includes(month) ? month : months[0]
  const rows = finance.transactions.filter((item) => item.date.startsWith(selected))

  return (
    <Screen>
      <ScreenHeader
        title="Movimientos"
        kicker={formatMonthKicker(selected)}
        right={(
          <Pressable onPress={() => setPicker(true)} style={[styles.chip, { borderColor: colors.border }]}>
            <Text style={[styles.chipLabel, { color: colors.body }]}>{formatMonthChip(selected)}</Text>
            <ChevronDown size={14} color={colors.muted} />
          </Pressable>
        )}
      />
      <FlatList
        data={rows}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={(
          <Text style={[styles.empty, { color: colors.muted }]}>
            {finance.hasConnectedInstitution
              ? 'Todavía no hay movimientos de este mes.'
              : 'Conecta tu banco para ver movimientos reales.'}
          </Text>
        )}
        ItemSeparatorComponent={Hairline}
        ListFooterComponent={rows.length ? (
          <Text style={[styles.footer, { color: colors.muted }]}>
            Mostrando {rows.length} de {finance.transactions.length} movimientos · desliza para ver más
          </Text>
        ) : null}
        renderItem={({ item }) => {
          const name = formatMerchantName(item.merchant || item.description || 'Movimiento')
          const expense = item.type === 'expense'
          return (
            <View style={styles.row}>
              <LetterMark name={name} />
              <View style={styles.copy}>
                <Text style={[styles.name, { color: colors.ink }]} numberOfLines={1}>{name}</Text>
                <Text style={[styles.meta, { color: colors.muted }]}>{item.category} · {formatRelativeDate(item.date)}</Text>
              </View>
              <Text style={[styles.amount, { color: expense ? colors.expense : colors.income }]}>
                {formatSignedMxn(item.amount, item.type)}
              </Text>
            </View>
          )
        }}
      />
      <SheetModal visible={picker} title="Periodo" onClose={() => setPicker(false)}>
        {months.map((item) => (
          <Pressable
            key={item}
            onPress={() => { setMonth(item); setPicker(false) }}
            style={styles.monthRow}
          >
            <Text style={[styles.monthLabel, { color: item === selected ? colors.accentBright : colors.ink }]}>
              {formatMonthKicker(item)}
            </Text>
          </Pressable>
        ))}
      </SheetModal>
    </Screen>
  )
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1.5,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipLabel: { fontFamily: fonts.medium, fontSize: 13 },
  list: { paddingHorizontal: 20, paddingBottom: 24 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  copy: { flex: 1, gap: 2 },
  name: { fontFamily: fonts.semibold, fontSize: 16 },
  meta: { fontFamily: fonts.regular, fontSize: 13 },
  amount: { fontFamily: fonts.displaySemibold, fontSize: 15 },
  empty: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, paddingTop: 32, textAlign: 'center' },
  footer: { fontFamily: fonts.regular, fontSize: 12, textAlign: 'center', paddingVertical: 16 },
  monthRow: { paddingVertical: 12 },
  monthLabel: { fontFamily: fonts.semibold, fontSize: 16 },
})
