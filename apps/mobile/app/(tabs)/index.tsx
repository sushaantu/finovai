import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { useFocusEffect, useRouter, type Href } from 'expo-router'
import { LinearGradient } from 'expo-linear-gradient'
import { Link2 } from 'lucide-react-native'
import { finalizeDashboardChatAnswer } from '@finovai/core'
import { useSendChatMessage } from '@finovai/core/react'
import { takeChatQuestion } from '../../src/chat-handoff'
import { FinAvatar } from '../../src/components/brand'
import { GradientButton } from '../../src/components/button'
import { MerchantBars, ProportionBar } from '../../src/components/bars'
import { ReadOnlyBadge, Screen, ScreenHeader, TrustFooter } from '../../src/components/chrome'
import { Composer, SuggestionChips } from '../../src/components/composer'
import { budgetCopy, EMPTY_CHAT_FAQS, leakHeadline } from '../../src/finance'
import { formatClock, formatMxn } from '../../src/format'
import { fonts } from '../../src/fonts'
import { useTheme } from '../../src/theme-context'
import { useFinance } from '../../src/use-finance'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  kind?: 'welcome' | 'empty' | 'text'
}

const CONNECTED_CHIPS = ['¿Dónde está mi fuga?', '¿Qué puedo ahorrar?']
const EMPTY_CHIPS = ['¿Por qué solo lectura?', '¿Qué bancos puedo conectar?']

export default function ChatScreen() {
  const router = useRouter()
  const { colors } = useTheme()
  const finance = useFinance()
  const sendChat = useSendChatMessage(finance.email || '')
  const scrollRef = useRef<ScrollView>(null)
  const [input, setInput] = useState('')
  const [pending, setPending] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const welcomeKey = `${finance.email}-${finance.hasTransactions}-${finance.hasConnectedInstitution}-${finance.leak?.amount || 0}`

  const welcome = useMemo<ChatMessage>(() => {
    if (!finance.hasTransactions) {
      return {
        id: `welcome-${welcomeKey}`,
        role: 'assistant',
        kind: 'empty',
        content: 'Aún no veo tus movimientos.',
      }
    }
    return {
      id: `welcome-${welcomeKey}`,
      role: 'assistant',
      kind: 'welcome',
      content: finance.leak ? leakHeadline(finance.leak) : 'Ya tengo movimientos conectados. Pregúntame dónde se fuga tu dinero.',
    }
  }, [finance.hasTransactions, finance.leak, welcomeKey])

  useEffect(() => {
    setMessages((current) => {
      const rest = current.filter((message) => !message.id.startsWith('welcome-'))
      return [welcome, ...rest]
    })
  }, [welcome])

  useEffect(() => {
    const last = messages[messages.length - 1]
    if (!last || last.kind === 'welcome' || last.kind === 'empty') return
    scrollRef.current?.scrollToEnd({ animated: true })
  }, [messages, pending])

  const ask = useCallback(async (question: string) => {
    const trimmed = question.trim()
    if (!trimmed || pending || !finance.email) return
    setInput('')
    setMessages((current) => [...current, { id: `user-${Date.now()}`, role: 'user', kind: 'text', content: trimmed }])
    setPending(true)
    try {
      const local = EMPTY_CHAT_FAQS[trimmed]
      const answer = local || finalizeDashboardChatAnswer((await sendChat.mutateAsync(trimmed)).answer)
      setMessages((current) => [...current, { id: `fin-${Date.now()}`, role: 'assistant', kind: 'text', content: answer }])
    } catch {
      setMessages((current) => [...current, {
        id: `fin-${Date.now()}`,
        role: 'assistant',
        kind: 'text',
        content: 'No pude responder ahora. Intenta de nuevo en un momento.',
      }])
    } finally {
      setPending(false)
    }
  }, [finance.email, pending, sendChat])

  useFocusEffect(useCallback(() => {
    if (pending) return
    const queued = takeChatQuestion()
    if (queued) void ask(queued)
  }, [ask, pending]))

  const chips = finance.hasTransactions ? CONNECTED_CHIPS : EMPTY_CHIPS
  const budget = budgetCopy(finance.summary.monthlySpending, finance.profile.monthlyBudget)

  return (
    <Screen>
      <ScreenHeader title="Chat" right={<ReadOnlyBadge />} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={8}>
        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={styles.thread}
          keyboardShouldPersistTaps="handled"
        >
          {finance.transactionsQuery.isPending && !finance.hasTransactions ? (
            <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} />
          ) : null}
          <Text style={[styles.stamp, { color: colors.faint }]}>
            {finance.hasTransactions ? `HOY · ${formatClock()}` : 'AHORA'}
          </Text>
          {messages.map((message) => (
            message.role === 'user' ? (
              <View key={message.id} style={styles.userWrap}>
                <LinearGradient colors={[...colors.gradient]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.userBubble}>
                  <Text style={styles.userText}>{message.content}</Text>
                </LinearGradient>
              </View>
            ) : (
              <View key={message.id} style={styles.finRow}>
                <FinAvatar size={32} />
                <View style={styles.finCol}>
                  <Text style={[styles.finName, { color: colors.muted }]}>Fin</Text>
                  {message.kind === 'welcome' && finance.leak ? (
                    <>
                      <Text style={[styles.headline, { color: colors.ink }]}>{message.content}</Text>
                      <MerchantBars items={finance.leak.merchants} />
                      <Text style={[styles.body, { color: colors.body }]}>{finance.leak.savingsHint}</Text>
                      <Text style={[styles.body, { color: colors.body }]}>{budget.body}</Text>
                      {finance.profile.monthlyBudget ? (
                        <View style={styles.budget}>
                          <ProportionBar value={finance.summary.monthlySpending} max={finance.profile.monthlyBudget} height={12} gradient />
                          <View style={styles.budgetLabels}>
                            <Text style={[styles.budgetSpent, { color: colors.body }]}>{formatMxn(finance.summary.monthlySpending)} gastado</Text>
                            <Text style={[styles.budgetGoal, { color: colors.muted }]}>Meta {formatMxn(finance.profile.monthlyBudget)}</Text>
                          </View>
                        </View>
                      ) : null}
                    </>
                  ) : message.kind === 'empty' ? (
                    <>
                      <Text style={[styles.headline, { color: colors.ink }]}>{message.content}</Text>
                      <Text style={[styles.body, { color: colors.body }]}>
                        Conecta tu banco en solo lectura y en un minuto te digo en dónde está tu fuga más grande del mes.
                      </Text>
                      <GradientButton
                        label="Conectar banco"
                        icon={<Link2 size={18} color="#FFFFFF" />}
                        onPress={() => router.push('/(tabs)/conectar' as Href)}
                      />
                      <TrustFooter label="Tarda ~1 minuto. Conexión por Syncfy, solo lectura. FinovAI nunca mueve tu dinero." />
                      <Text style={[styles.body, { color: colors.body }]}>
                        Cuando conectes, cada semana te aviso aquí de tu fuga más grande y de cómo bajarla.
                      </Text>
                    </>
                  ) : (
                    <Text style={[styles.body, { color: colors.body }]}>{message.content}</Text>
                  )}
                </View>
              </View>
            )
          ))}
          {pending ? (
            <View style={styles.finRow}>
              <FinAvatar size={32} />
              <Text style={[styles.finName, { color: colors.muted, marginTop: 8 }]}>Fin está escribiendo…</Text>
            </View>
          ) : null}
        </ScrollView>
        <SuggestionChips items={chips} onPress={(item) => { void ask(item) }} />
        <Composer value={input} onChange={setInput} onSend={() => { void ask(input) }} disabled={pending} />
      </KeyboardAvoidingView>
    </Screen>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  thread: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8, gap: 16 },
  stamp: { alignSelf: 'center', fontFamily: fonts.semibold, fontSize: 11, letterSpacing: 1 },
  finRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  finCol: { flex: 1, gap: 10 },
  finName: { fontFamily: fonts.semibold, fontSize: 12 },
  headline: { fontFamily: fonts.displayBold, fontSize: 20, lineHeight: 27, letterSpacing: -0.2 },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22 },
  budget: { gap: 6 },
  budgetLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  budgetSpent: { fontFamily: fonts.displaySemibold, fontSize: 12 },
  budgetGoal: { fontFamily: fonts.medium, fontSize: 12 },
  userWrap: { alignItems: 'flex-end' },
  userBubble: { maxWidth: 250, borderTopLeftRadius: 18, borderTopRightRadius: 18, borderBottomLeftRadius: 18, borderBottomRightRadius: 4, paddingVertical: 11, paddingHorizontal: 15 },
  userText: { color: '#FFFFFF', fontFamily: fonts.regular, fontSize: 15, lineHeight: 21 },
})
