import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useRouter, type Href } from 'expo-router'
import { queueChatQuestion } from '../../src/chat-handoff'
import { ProportionBar } from '../../src/components/bars'
import { Screen, ScreenHeader } from '../../src/components/chrome'
import { CATEGORY_COLORS } from '../../src/finance'
import { formatMxn, formatMonthChip } from '../../src/format'
import { fonts } from '../../src/fonts'
import { useTheme } from '../../src/theme-context'
import { useFinance } from '../../src/use-finance'

export default function CategoriasScreen() {
  const router = useRouter()
  const { colors } = useTheme()
  const finance = useFinance()
  const analysis = finance.categoryAnalysis
  const max = analysis.categories[0]?.amount || 1
  const spent = analysis.spendingTotal
  const goal = analysis.budgetTotal || finance.profile.monthlyBudget
  const remaining = goal ? Math.round((goal - spent) * 100) / 100 : null

  return (
    <Screen>
      <ScreenHeader
        title="Categorías"
        meta={(
          <View style={styles.monthRow}>
            <Text style={[styles.kicker, { color: colors.muted }]}>ESTE MES</Text>
            <Text style={[styles.total, { color: colors.ink }]}>{formatMxn(spent)}</Text>
          </View>
        )}
      />
      <ScrollView contentContainerStyle={styles.body}>
        {analysis.categories.length === 0 ? (
          <Text style={[styles.empty, { color: colors.muted }]}>
            {finance.hasConnectedInstitution
              ? 'Cuando entren movimientos, aquí ves en qué se te va el mes.'
              : 'Conecta tu banco para ver categorías reales.'}
          </Text>
        ) : analysis.categories.slice(0, 8).map((item, index) => {
          const leak = index === 0 && item.deltaFromPrevious > 0
          return (
            <View key={item.category} style={styles.row}>
              <View style={styles.labelRow}>
                <Text style={[styles.name, { color: colors.ink }]}>{item.category}</Text>
                <Text style={[styles.amount, { color: index === 0 ? colors.accentBright : colors.soft }]}>{formatMxn(item.amount)}</Text>
              </View>
              <ProportionBar
                value={item.amount}
                max={max}
                color={CATEGORY_COLORS[item.category] || colors.bar}
                gradient={index === 0}
                height={10}
              />
              {leak ? (
                <View style={styles.leak}>
                  <Text style={[styles.leakText, { color: colors.expense }]}>
                    Tu fuga: {formatMxn(item.deltaFromPrevious)} más que en {analysis.previousPeriod ? formatMonthChip(analysis.previousPeriod).toLowerCase() : 'el mes anterior'}.
                  </Text>
                  <Pressable onPress={() => {
                    queueChatQuestion(`Analiza mi fuga en ${item.category}`)
                    router.push('/(tabs)' as Href)
                  }}
                  >
                    <Text style={[styles.link, { color: colors.accentBright }]}>Ver en Chat</Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          )
        })}
        {goal ? (
          <View style={[styles.budget, { backgroundColor: colors.card }]}>
            <View style={styles.labelRow}>
              <Text style={[styles.budgetTitle, { color: colors.ink }]}>Presupuesto del mes</Text>
              <Text style={[styles.remain, { color: remaining != null && remaining >= 0 ? colors.income : colors.expense }]}>
                {remaining == null ? '' : remaining >= 0 ? `Te quedan ${formatMxn(remaining)}` : `Te pasaste ${formatMxn(Math.abs(remaining))}`}
              </Text>
            </View>
            <ProportionBar value={spent} max={goal} height={12} gradient />
            <View style={styles.labelRow}>
              <Text style={[styles.budgetMeta, { color: colors.body }]}>{formatMxn(spent)} gastado</Text>
              <Text style={[styles.budgetMeta, { color: colors.muted }]}>Meta {formatMxn(goal)}</Text>
            </View>
          </View>
        ) : analysis.categories.length ? (
          <View style={[styles.budget, { backgroundColor: colors.card }]}>
            <Text style={[styles.budgetTitle, { color: colors.ink }]}>Presupuesto del mes</Text>
            <Text style={[styles.budgetMeta, { color: colors.body }]}>
              Agrega un presupuesto en Ajustes para saber si vas bien.
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </Screen>
  )
}

const styles = StyleSheet.create({
  monthRow: { flexDirection: 'row', alignItems: 'baseline', gap: 10 },
  kicker: { fontFamily: fonts.semibold, fontSize: 11, letterSpacing: 1.1 },
  total: { fontFamily: fonts.displayExtraBold, fontSize: 26, letterSpacing: -0.5 },
  body: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 32, gap: 18 },
  row: { gap: 8 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 },
  name: { fontFamily: fonts.semibold, fontSize: 16 },
  amount: { fontFamily: fonts.displayBold, fontSize: 16 },
  leak: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' },
  leakText: { fontFamily: fonts.regular, fontSize: 13, flexShrink: 1 },
  link: { fontFamily: fonts.semibold, fontSize: 13 },
  empty: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, textAlign: 'center', paddingTop: 24 },
  budget: { borderRadius: 18, padding: 16, gap: 10, marginTop: 8 },
  budgetTitle: { fontFamily: fonts.semibold, fontSize: 15 },
  remain: { fontFamily: fonts.semibold, fontSize: 13 },
  budgetMeta: { fontFamily: fonts.medium, fontSize: 12 },
})
