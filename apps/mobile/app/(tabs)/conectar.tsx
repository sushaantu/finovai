import { useCallback, useState } from 'react'
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useFocusEffect, useRouter, type Href } from 'expo-router'
import { Check, Link2, Lock, Plus, RefreshCw } from 'lucide-react-native'
import { queryKeys, useApiClient } from '@finovai/core/react'
import { useQueryClient } from '@tanstack/react-query'
import { GradientButton } from '../../src/components/button'
import { Hairline, Screen, ScreenHeader, SectionLabel } from '../../src/components/chrome'
import { LetterMark } from '../../src/components/list'
import { AVAILABLE_MARKS, credentialLabel, syncfyCredentialIsConnected, syncfyCredentialNeedsReconnect } from '../../src/finance'
import { formatSyncTime } from '../../src/format'
import { fonts } from '../../src/fonts'
import { useTheme } from '../../src/theme-context'
import { useFinance } from '../../src/use-finance'

export default function ConectarScreen() {
  const router = useRouter()
  const { colors } = useTheme()
  const finance = useFinance()
  const api = useApiClient()
  const queryClient = useQueryClient()
  const [status, setStatus] = useState('')

  const refetchCredentials = finance.credentialsQuery.refetch
  useFocusEffect(useCallback(() => {
    void refetchCredentials()
  }, [refetchCredentials]))

  const connected = finance.credentials.filter(syncfyCredentialIsConnected)
  const openWidget = () => router.push('/conectar-widget' as Href)

  const manage = (credentialId: string, name: string) => {
    Alert.alert(name, 'Conexión de solo lectura vía Syncfy.', [
      {
        text: 'Actualizar',
        onPress: async () => {
          if (!finance.email) return
          try {
            const response = await api.refreshSyncfyCredential(finance.email, credentialId)
            setStatus(response.message || 'Sincronización pedida.')
            void finance.credentialsQuery.refetch()
            void finance.transactionsQuery.refetch()
          } catch (error) {
            setStatus(error instanceof Error ? error.message : 'No pudimos actualizar.')
          }
        },
      },
      {
        text: 'Desconectar',
        style: 'destructive',
        onPress: () => {
          Alert.alert('¿Desconectar esta cuenta?', 'FinovAI dejará de leer sus movimientos.', [
            { text: 'Cancelar', style: 'cancel' },
            {
              text: 'Desconectar',
              style: 'destructive',
              onPress: async () => {
                if (!finance.email) return
                try {
                  const response = await api.deleteSyncfyCredential(finance.email, credentialId)
                  queryClient.setQueryData(queryKeys.syncfyCredentials(finance.email), { credentials: response.credentials })
                  void finance.transactionsQuery.refetch()
                  setStatus(response.message || 'Cuenta desconectada.')
                } catch (error) {
                  setStatus(error instanceof Error ? error.message : 'No pudimos desconectar.')
                }
              },
            },
          ])
        },
      },
      { text: 'Cerrar', style: 'cancel' },
    ])
  }

  return (
    <Screen>
      <ScreenHeader
        title="Conectar"
        subtitle={connected.length
          ? 'FinovAI solo lee tus movimientos. No puede transferir, pagar ni sacar dinero.'
          : 'Aún no has conectado ninguna cuenta.'}
      />
      <ScrollView contentContainerStyle={styles.body}>
        {connected.length ? (
          <>
            <View style={[styles.trustCard, { backgroundColor: colors.card }]}>
              <Lock size={16} color={colors.income} />
              <Text style={[styles.trustCopy, { color: colors.body }]}>
                Conexión de solo lectura vía Syncfy. Puedes desconectar cuando quieras.
              </Text>
            </View>
            <SectionLabel>CONECTADO</SectionLabel>
            {finance.credentials.map((credential) => {
              const name = credentialLabel(credential)
              const ok = syncfyCredentialIsConnected(credential)
              const reconnect = syncfyCredentialNeedsReconnect(credential)
              const sync = formatSyncTime(credential.lastSuccessfulSyncAt || credential.lastPullAt)
              return (
                <View key={credential.id}>
                  <Hairline />
                  <Pressable onPress={() => manage(credential.id, name)} style={styles.account}>
                    <LetterMark name={name} />
                    <View style={styles.accountCopy}>
                      <Text style={[styles.accountName, { color: colors.ink }]}>{name}</Text>
                      <Text style={[styles.accountStatus, { color: ok ? colors.income : colors.expense }]}>
                        ● {reconnect ? 'Reconectar acceso' : ok ? 'Conectado · solo lectura' : 'Revisar conexión'}
                      </Text>
                      {sync ? <Text style={[styles.accountMeta, { color: colors.muted }]}>Última sincronización: {sync}</Text> : null}
                    </View>
                    <Text style={[styles.chevron, { color: colors.faint }]}>›</Text>
                  </Pressable>
                </View>
              )
            })}
            <Hairline />
            <GradientButton label="Conectar otra cuenta" icon={<Plus size={18} color="#FFFFFF" />} onPress={openWidget} />
            <Text style={[styles.centerMuted, { color: colors.muted }]}>Bancos, tarjetas y el SAT</Text>
            <View style={[styles.trustCard, { backgroundColor: colors.card }]}>
              <RefreshCw size={16} color={colors.muted} />
              <Text style={[styles.trustCopy, { color: colors.muted }]}>
                FinovAI sincroniza tus movimientos varias veces al día. También puedes forzar una actualización tocando la cuenta.
              </Text>
            </View>
            <MarksRow />
          </>
        ) : (
          <>
            <Text style={[styles.headline, { color: colors.soft }]}>Conecta tu banco en solo lectura.</Text>
            {[
              'FinovAI ve tus movimientos para encontrar fugas y patrones.',
              'No puede transferir, pagar ni sacar dinero. Nunca.',
              'Desconectas cuando quieras, desde Ajustes.',
            ].map((line, index) => (
              <View key={line}>
                {index > 0 ? <Hairline /> : null}
                <View style={styles.point}>
                  <View style={[styles.check, { backgroundColor: colors.card }]}>
                    <Check size={14} color={colors.teal} strokeWidth={3} />
                  </View>
                  <Text style={[styles.pointCopy, { color: colors.body }]}>{line}</Text>
                </View>
              </View>
            ))}
            <View style={styles.syncfy}>
              <Lock size={13} color={colors.muted} />
              <Text style={[styles.accountMeta, { color: colors.muted }]}>Conexión segura vía Syncfy</Text>
            </View>
            <MarksRow />
            <GradientButton label="Conectar banco" icon={<Link2 size={18} color="#FFFFFF" />} onPress={openWidget} />
          </>
        )}
        {status ? <Text style={[styles.centerMuted, { color: colors.muted }]}>{status}</Text> : null}
      </ScrollView>
    </Screen>
  )
}

function MarksRow() {
  const { colors } = useTheme()
  return (
    <View style={styles.marks}>
      <SectionLabel>DISPONIBLES</SectionLabel>
      <View style={styles.markRow}>
        {AVAILABLE_MARKS.map((mark) => (
          <LetterMark key={mark.name} name={mark.name} label={mark.label} size={36} />
        ))}
        <Text style={[styles.more, { color: colors.muted }]}>y más</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 32, gap: 16 },
  trustCard: { flexDirection: 'row', gap: 10, borderRadius: 16, padding: 14, alignItems: 'flex-start' },
  trustCopy: { flex: 1, fontFamily: fonts.regular, fontSize: 14, lineHeight: 20 },
  account: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  accountCopy: { flex: 1, gap: 3 },
  accountName: { fontFamily: fonts.semibold, fontSize: 16 },
  accountStatus: { fontFamily: fonts.medium, fontSize: 13 },
  accountMeta: { fontFamily: fonts.regular, fontSize: 12 },
  chevron: { fontSize: 22 },
  centerMuted: { textAlign: 'center', fontFamily: fonts.regular, fontSize: 13 },
  headline: { fontFamily: fonts.displayBold, fontSize: 22, lineHeight: 28 },
  point: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingVertical: 12 },
  check: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  pointCopy: { flex: 1, fontFamily: fonts.regular, fontSize: 15, lineHeight: 22 },
  syncfy: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  marks: { gap: 10 },
  markRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  more: { fontFamily: fonts.medium, fontSize: 13, marginLeft: 4 },
})
