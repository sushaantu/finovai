import { useRef } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { fonts } from '../fonts'
import { useTheme } from '../theme-context'

export function OtpInput({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  const { colors } = useTheme()
  const inputRef = useRef<TextInput>(null)
  const digits = value.replace(/\D/g, '').slice(0, 6)

  return (
    <Pressable onPress={() => inputRef.current?.focus()} style={styles.wrap}>
      <TextInput
        ref={inputRef}
        value={digits}
        onChangeText={(next) => onChange(next.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        autoFocus
        caretHidden
        style={styles.hidden}
      />
      {Array.from({ length: 6 }, (_, index) => {
        const active = index === digits.length
        return (
          <View
            key={index}
            style={[
              styles.cell,
              {
                backgroundColor: colors.input,
                borderColor: active ? colors.accent : colors.border,
              },
            ]}
          >
            <Text style={[styles.digit, { color: colors.ink }]}>{digits[index] || ''}</Text>
            {active && !digits[index] ? <View style={[styles.caret, { backgroundColor: colors.accent }]} /> : null}
          </View>
        )
      })}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', gap: 8, justifyContent: 'space-between' },
  hidden: { position: 'absolute', opacity: 0, width: 1, height: 1 },
  cell: {
    width: 48,
    height: 56,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digit: { fontFamily: fonts.displayBold, fontSize: 22 },
  caret: { position: 'absolute', width: 2, height: 22, borderRadius: 1 },
})
