import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ApiError } from '@finovai/core'
import { apiClient } from '../src/api'
import { BrandLockup, FinAvatar } from '../src/components/brand'
import { GradientButton } from '../src/components/button'
import { TrustFooter } from '../src/components/chrome'
import { Field } from '../src/components/sheet'
import { OtpInput } from '../src/components/otp'
import { fonts } from '../src/fonts'
import { useSession } from '../src/session-context'
import { useTheme } from '../src/theme-context'

const RESEND_SECONDS = 60

export default function LoginScreen() {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  const { signIn } = useSession()
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [pendingEmail, setPendingEmail] = useState('')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [resendIn, setResendIn] = useState(0)

  const startResendTimer = () => setResendIn(RESEND_SECONDS)

  useEffect(() => {
    if (resendIn <= 0) return
    const timer = setTimeout(() => setResendIn((current) => current - 1), 1000)
    return () => clearTimeout(timer)
  }, [resendIn])

  const requestCode = async (nextEmail: string) => {
    const response = await apiClient.signup(nextEmail, {
      diagnosticData: JSON.stringify({ source: 'mobile-email-gate', capturedAt: new Date().toISOString() }),
    })
    const registeredEmail = response.email || nextEmail
    if (response.verificationRequired) {
      setPendingEmail(registeredEmail)
      setStatus(response.debugCode ? `Código local: ${response.debugCode}` : '')
      startResendTimer()
      return
    }
    signIn(registeredEmail, response.clientSecret)
  }

  const submitEmail = async () => {
    const normalized = email.trim().toLowerCase()
    if (!normalized.includes('@')) {
      setStatus('Ingresa un correo válido.')
      return
    }
    setBusy(true)
    setStatus('')
    try {
      await requestCode(normalized)
    } catch (error) {
      setStatus(error instanceof ApiError || error instanceof Error ? error.message : 'No pudimos entrar.')
    } finally {
      setBusy(false)
    }
  }

  const submitCode = async () => {
    if (code.trim().length < 6) {
      setStatus('Escribe los 6 dígitos.')
      return
    }
    setBusy(true)
    setStatus('')
    try {
      const response = await apiClient.verifyLoginCode(pendingEmail, code.trim(), 'mobile-email-gate')
      if (response.verificationRequired) {
        setStatus('El código no coincidió. Intenta otra vez.')
        return
      }
      signIn(response.email || pendingEmail, response.clientSecret)
    } catch (error) {
      setStatus(error instanceof ApiError || error instanceof Error ? error.message : 'No pudimos verificar.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: colors.paper, paddingTop: insets.top, paddingBottom: insets.bottom }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.body}>
        {pendingEmail ? (
          <>
            <BrandLockup size="sm" />
            <View style={styles.copy}>
              <Text style={[styles.title, { color: colors.ink }]}>Escribe tu código</Text>
              <Text style={[styles.lede, { color: colors.muted }]}>
                Te enviamos un código de 6 dígitos a <Text style={{ color: colors.ink, fontFamily: fonts.semibold }}>{pendingEmail}</Text>
              </Text>
              <Pressable onPress={() => { setPendingEmail(''); setCode(''); setStatus('') }}>
                <Text style={[styles.link, { color: colors.accentBright }]}>Cambiar correo</Text>
              </Pressable>
            </View>
            <OtpInput value={code} onChange={setCode} />
            <Text style={[styles.helper, { color: colors.muted }]}>
              {resendIn > 0 ? `Reenviar código en 0:${String(resendIn).padStart(2, '0')}` : 'Puedes reenviar el código.'}
            </Text>
            {resendIn === 0 ? (
              <Pressable onPress={() => { void requestCode(pendingEmail) }}>
                <Text style={[styles.link, { color: colors.accentBright }]}>Reenviar código</Text>
              </Pressable>
            ) : null}
            <GradientButton label="Verificar" onPress={() => { void submitCode() }} busy={busy} disabled={code.length < 6} />
            <Text style={[styles.helper, { color: colors.muted }]}>¿No te llega? Revisa spam o toca Reenviar código.</Text>
            <View style={styles.preview}>
              <FinAvatar size={30} />
              <View style={[styles.bubble, { backgroundColor: colors.card }]}>
                <Text style={[styles.previewName, { color: colors.muted }]}>Fin</Text>
                <Text style={[styles.previewBody, { color: colors.body }]}>
                  En cuanto entres te digo tu fuga de la semana, con el número en pesos.
                </Text>
              </View>
            </View>
          </>
        ) : (
          <>
            <Text style={[styles.kicker, { color: colors.muted }]}>MÉXICO Y LATAM</Text>
            <BrandLockup size="lg" />
            <View style={styles.copy}>
              <Text style={[styles.title, { color: colors.ink }]}>Pregúntale a tu dinero.</Text>
              <Text style={[styles.lede, { color: colors.muted }]}>
                Conecta tu banco en solo lectura y te digo en dónde se te va cada mes.
              </Text>
            </View>
            <View style={styles.preview}>
              <FinAvatar size={30} />
              <View>
                <Text style={[styles.previewName, { color: colors.muted }]}>Fin</Text>
                <View style={[styles.bubble, { backgroundColor: colors.card }]}>
                  <Text style={[styles.previewBody, { color: colors.body }]}>
                    Esta semana tu fuga fue comida fuera: llevas $4,280 MXN. Te muestro cómo bajarla.
                  </Text>
                </View>
              </View>
            </View>
            <View style={styles.form}>
              <Field
                label="Correo"
                value={email}
                onChange={setEmail}
                placeholder="ana@correo.mx"
                keyboardType="email-address"
              />
              <GradientButton label="Continuar" onPress={() => { void submitEmail() }} busy={busy} />
              <Text style={[styles.helper, { color: colors.muted, textAlign: 'center' }]}>
                Sin contraseña. Te mandamos un código de 6 dígitos.
              </Text>
            </View>
          </>
        )}
        {status ? <Text style={[styles.status, { color: colors.muted }]}>{status}</Text> : null}
        {busy && Platform.OS === 'web' ? <ActivityIndicator color={colors.accent} /> : null}
      </View>
      <TrustFooter />
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'space-between' },
  body: { flex: 1, paddingHorizontal: 24, paddingTop: 40, gap: 18 },
  kicker: { fontFamily: fonts.bold, fontSize: 12, letterSpacing: 1.9 },
  copy: { maxWidth: 310, gap: 10 },
  title: { fontFamily: fonts.displaySemibold, fontSize: 21, lineHeight: 27, letterSpacing: -0.2 },
  lede: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 23 },
  link: { fontFamily: fonts.semibold, fontSize: 15 },
  helper: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19 },
  preview: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginTop: 8 },
  previewName: { fontFamily: fonts.semibold, fontSize: 12, marginBottom: 5 },
  bubble: { maxWidth: 250, borderTopLeftRadius: 4, borderTopRightRadius: 18, borderBottomRightRadius: 18, borderBottomLeftRadius: 18, paddingVertical: 13, paddingHorizontal: 15 },
  previewBody: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22 },
  form: { marginTop: 'auto', gap: 12, paddingBottom: 8 },
  status: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20 },
})
