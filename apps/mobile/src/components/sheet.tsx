import { type ReactNode } from 'react'
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { fonts } from '../fonts'
import { useTheme } from '../theme-context'
import { DangerButton, GradientButton, OutlineButton } from './button'

export function SheetModal({
  visible,
  title,
  subtitle,
  children,
  onClose,
}: {
  visible: boolean
  title: string
  subtitle?: string
  children: ReactNode
  onClose: () => void
}) {
  const { colors } = useTheme()
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.sheetWrap}>
        <View style={[styles.sheet, { backgroundColor: colors.paper, borderColor: colors.line }]}>
          <Text style={[styles.title, { color: colors.ink }]}>{title}</Text>
          {subtitle ? <Text style={[styles.subtitle, { color: colors.muted }]}>{subtitle}</Text> : null}
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

export function Field({
  label,
  value,
  onChange,
  placeholder,
  keyboardType = 'default',
  autoCapitalize = 'none',
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'number-pad'
  autoCapitalize?: 'none' | 'sentences' | 'characters'
}) {
  const { colors } = useTheme()
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.muted }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.faint}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        style={[styles.input, { color: colors.ink, backgroundColor: colors.input, borderColor: colors.border }]}
      />
    </View>
  )
}

export function SheetActions({
  confirmLabel,
  onConfirm,
  onCancel,
  busy,
  disabled,
  destructive,
}: {
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
  busy?: boolean
  disabled?: boolean
  destructive?: boolean
}) {
  return (
    <View style={styles.actions}>
      {destructive ? (
        <DangerButton label={confirmLabel} onPress={onConfirm} busy={busy} disabled={disabled} />
      ) : (
        <GradientButton label={confirmLabel} onPress={onConfirm} busy={busy} disabled={disabled} />
      )}
      <OutlineButton label="Cancelar" onPress={onCancel} />
    </View>
  )
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.55)' },
  sheetWrap: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 28,
    gap: 12,
  },
  title: { fontFamily: fonts.displayBold, fontSize: 22 },
  subtitle: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20 },
  field: { gap: 8 },
  label: { fontFamily: fonts.semibold, fontSize: 13 },
  input: {
    height: 56,
    borderWidth: 1.5,
    borderRadius: 16,
    paddingHorizontal: 18,
    fontFamily: fonts.regular,
    fontSize: 16,
  },
  actions: { gap: 10, marginTop: 8 },
})
