import { useEffect, useState } from 'react'
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Moon, Sun } from 'lucide-react-native'
import { useInviteSpouse, useSaveProfile, useDeleteAccount } from '@finovai/core/react'
import { OutlineButton } from '../../src/components/button'
import { Hairline, Screen, ScreenHeader, SectionLabel } from '../../src/components/chrome'
import { SettingsRow } from '../../src/components/list'
import { Field, SheetActions, SheetModal } from '../../src/components/sheet'
import { formatMxn, moneyInputValue, parseMoneyInput } from '../../src/format'
import { fonts } from '../../src/fonts'
import { useSession } from '../../src/session-context'
import { useTheme } from '../../src/theme-context'
import { useFinance } from '../../src/use-finance'

export default function AjustesScreen() {
  const { colors, scheme, setScheme } = useTheme()
  const { email, signOut } = useSession()
  const finance = useFinance()
  const saveProfile = useSaveProfile(email || '')
  const inviteSpouse = useInviteSpouse(email || '')
  const deleteAccount = useDeleteAccount(email || '')
  const [incomeOpen, setIncomeOpen] = useState(false)
  const [budgetOpen, setBudgetOpen] = useState(false)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [income, setIncome] = useState('')
  const [budget, setBudget] = useState('')
  const [spouse, setSpouse] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState('')
  const [status, setStatus] = useState('')

  useEffect(() => {
    setIncome(moneyInputValue(finance.profile.monthlyIncome))
    setBudget(moneyInputValue(finance.profile.monthlyBudget))
  }, [finance.profile.monthlyBudget, finance.profile.monthlyIncome])

  const saveMoney = async (field: 'monthlyIncome' | 'monthlyBudget', raw: string) => {
    if (!email) return
    const amount = parseMoneyInput(raw)
    if (!amount) {
      setStatus('Escribe un monto válido.')
      return
    }
    try {
      await saveProfile.mutateAsync({
        currency: finance.currency,
        monthlyIncome: field === 'monthlyIncome' ? amount : finance.profile.monthlyIncome,
        monthlyBudget: field === 'monthlyBudget' ? amount : finance.profile.monthlyBudget,
        categoryBudgets: finance.profile.categoryBudgets,
      })
      setIncomeOpen(false)
      setBudgetOpen(false)
      setStatus('Guardado.')
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'No pudimos guardar.')
    }
  }

  const sendInvite = async () => {
    if (!email) return
    const next = spouse.trim().toLowerCase()
    if (!next.includes('@') || next === email) {
      setStatus('Usa el correo de tu pareja.')
      return
    }
    try {
      const response = await inviteSpouse.mutateAsync(next)
      setSpouse('')
      setInviteOpen(false)
      setStatus(response.emailSent ? `Invitación enviada a ${next}.` : `Invitación guardada para ${next}.`)
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'No pudimos invitar.')
    }
  }

  const confirmDeleteAccount = async () => {
    if (!email || deleteConfirm.trim().toUpperCase() !== 'ELIMINAR') return
    try {
      await deleteAccount.mutateAsync()
      setDeleteOpen(false)
      setDeleteConfirm('')
      signOut()
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'No pudimos eliminar la cuenta.')
    }
  }

  return (
    <Screen>
      <ScreenHeader title="Ajustes" />
      <ScrollView contentContainerStyle={styles.body}>
        <SectionLabel>CUENTA</SectionLabel>
        <SettingsRow label="Correo" value={email || ''} />
        <Hairline />
        <SectionLabel>FINANZAS</SectionLabel>
        <SettingsRow
          label="Ingreso mensual"
          subtitle="Para saber si vas bien el mes"
          value={finance.profile.monthlyIncome ? formatMxn(finance.profile.monthlyIncome) : 'Agregar'}
          onPress={() => setIncomeOpen(true)}
        />
        <Hairline />
        <SettingsRow
          label="Presupuesto del mes"
          value={finance.profile.monthlyBudget ? formatMxn(finance.profile.monthlyBudget) : 'Agregar'}
          onPress={() => setBudgetOpen(true)}
        />
        <Hairline />
        <SectionLabel>APARIENCIA</SectionLabel>
        <View style={styles.themeRow}>
          <Text style={[styles.themeLabel, { color: colors.ink }]}>Tema</Text>
          <View style={[styles.segment, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Pressable onPress={() => setScheme('light')} style={styles.segmentItem}>
              {scheme === 'light' ? (
                <LinearGradient colors={[...colors.gradient]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.segmentActive}>
                  <Sun size={14} color="#FFFFFF" />
                  <Text style={styles.segmentActiveLabel}>Claro</Text>
                </LinearGradient>
              ) : (
                <View style={styles.segmentIdle}>
                  <Sun size={14} color={colors.muted} />
                  <Text style={[styles.segmentIdleLabel, { color: colors.muted }]}>Claro</Text>
                </View>
              )}
            </Pressable>
            <Pressable onPress={() => setScheme('dark')} style={styles.segmentItem}>
              {scheme === 'dark' ? (
                <LinearGradient colors={[...colors.gradient]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.segmentActive}>
                  <Moon size={14} color="#FFFFFF" />
                  <Text style={styles.segmentActiveLabel}>Oscuro</Text>
                </LinearGradient>
              ) : (
                <View style={styles.segmentIdle}>
                  <Moon size={14} color={colors.muted} />
                  <Text style={[styles.segmentIdleLabel, { color: colors.muted }]}>Oscuro</Text>
                </View>
              )}
            </Pressable>
          </View>
        </View>
        <Hairline />
        <SectionLabel>PAREJA</SectionLabel>
        <SettingsRow
          label="Invitar a tu pareja"
          subtitle="Ven las mismas fugas. No pueden mover dinero."
          trailing={<Text style={[styles.link, { color: colors.accentBright }]}>Invitar</Text>}
          onPress={() => setInviteOpen(true)}
        />
        <Hairline />
        <OutlineButton
          label="Cerrar sesión"
          onPress={() => Alert.alert('¿Cerrar sesión?', undefined, [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Cerrar sesión', style: 'destructive', onPress: signOut },
          ])}
        />
        <OutlineButton
          label="Eliminar cuenta"
          tone="danger"
          onPress={() => {
            setDeleteConfirm('')
            setDeleteOpen(true)
          }}
        />
        {status ? <Text style={[styles.footer, { color: colors.muted }]}>{status}</Text> : null}
        <Text style={[styles.footer, { color: colors.muted }]}>FinovAI v1.0 · Solo lectura</Text>
        <Text style={[styles.footer, { color: colors.muted }]}>Analiza y te señala. No mueve tu dinero.</Text>
      </ScrollView>

      <SheetModal visible={incomeOpen} title="Ingreso mensual" subtitle="Para saber si vas bien el mes." onClose={() => setIncomeOpen(false)}>
        <Field label="Monto" value={income} onChange={setIncome} placeholder="32000" keyboardType="numeric" />
        <SheetActions confirmLabel="Guardar" onConfirm={() => { void saveMoney('monthlyIncome', income) }} onCancel={() => setIncomeOpen(false)} busy={saveProfile.isPending} />
      </SheetModal>
      <SheetModal visible={budgetOpen} title="Presupuesto del mes" onClose={() => setBudgetOpen(false)}>
        <Field label="Monto" value={budget} onChange={setBudget} placeholder="20000" keyboardType="numeric" />
        <SheetActions confirmLabel="Guardar" onConfirm={() => { void saveMoney('monthlyBudget', budget) }} onCancel={() => setBudgetOpen(false)} busy={saveProfile.isPending} />
      </SheetModal>
      <SheetModal visible={inviteOpen} title="Invitar a tu pareja" subtitle="Ven las mismas fugas. No pueden mover dinero." onClose={() => setInviteOpen(false)}>
        <Field label="Correo" value={spouse} onChange={setSpouse} placeholder="pareja@correo.mx" keyboardType="email-address" />
        <SheetActions confirmLabel="Invitar" onConfirm={() => { void sendInvite() }} onCancel={() => setInviteOpen(false)} busy={inviteSpouse.isPending} />
      </SheetModal>
      <SheetModal
        visible={deleteOpen}
        title="Eliminar cuenta"
        subtitle="Se borra tu cuenta, tus movimientos y las conexiones bancarias. No se puede deshacer."
        onClose={() => setDeleteOpen(false)}
      >
        <Field
          label='Escribe ELIMINAR para confirmar'
          value={deleteConfirm}
          onChange={setDeleteConfirm}
          placeholder="ELIMINAR"
          autoCapitalize="characters"
        />
        <SheetActions
          confirmLabel="Eliminar cuenta"
          destructive
          disabled={deleteConfirm.trim().toUpperCase() !== 'ELIMINAR'}
          onConfirm={() => { void confirmDeleteAccount() }}
          onCancel={() => setDeleteOpen(false)}
          busy={deleteAccount.isPending}
        />
      </SheetModal>
    </Screen>
  )
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 36, gap: 4 },
  themeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, gap: 12 },
  themeLabel: { fontFamily: fonts.semibold, fontSize: 16 },
  segment: { flexDirection: 'row', borderRadius: 999, borderWidth: 1, padding: 3, gap: 2 },
  segmentItem: { borderRadius: 999, overflow: 'hidden' },
  segmentActive: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999 },
  segmentActiveLabel: { color: '#FFFFFF', fontFamily: fonts.semibold, fontSize: 13 },
  segmentIdle: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8 },
  segmentIdleLabel: { fontFamily: fonts.medium, fontSize: 13 },
  link: { fontFamily: fonts.semibold, fontSize: 15 },
  footer: { fontFamily: fonts.regular, fontSize: 12, textAlign: 'center', marginTop: 8, lineHeight: 18 },
})
