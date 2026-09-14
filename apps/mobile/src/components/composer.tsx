import { useEffect, useRef } from 'react'
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { ArrowUp } from 'lucide-react-native'
import { fonts } from '../fonts'
import { useTheme } from '../theme-context'
import { Chip } from './chrome'

export function SuggestionChips({
  items,
  onPress,
}: {
  items: string[]
  onPress: (value: string) => void
}) {
  return (
    <View style={styles.wrap}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        {items.map((item) => (
          <Chip key={item} label={item} onPress={() => onPress(item)} />
        ))}
      </ScrollView>
    </View>
  )
}

export function Composer({
  value,
  onChange,
  onSend,
  placeholder = 'Pregúntale a tu dinero…',
  disabled,
}: {
  value: string
  onChange: (value: string) => void
  onSend: () => void
  placeholder?: string
  disabled?: boolean
}) {
  const { colors } = useTheme()
  const inputRef = useRef<TextInput>(null)
  useEffect(() => {
    return () => inputRef.current?.blur()
  }, [])

  return (
    <View style={[styles.composer, { backgroundColor: colors.paper, borderTopColor: colors.line }]}>
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.faint}
        style={[styles.input, { color: colors.ink, borderColor: colors.border }]}
        returnKeyType="send"
        onSubmitEditing={onSend}
        editable={!disabled}
      />
      <Pressable onPress={onSend} disabled={disabled || !value.trim()} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
        <View style={[styles.sendEdge, { backgroundColor: colors.buttonEdge }]}>
          <LinearGradient colors={[...colors.gradient]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.send}>
            <ArrowUp size={20} color="#FFFFFF" strokeWidth={2.5} />
          </LinearGradient>
        </View>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { flexGrow: 0, flexShrink: 0 },
  chips: { paddingHorizontal: 20, gap: 8, paddingTop: 10, paddingBottom: 12, alignItems: 'center' },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  input: {
    flex: 1,
    height: 46,
    borderWidth: 1.5,
    borderRadius: 999,
    paddingHorizontal: 18,
    fontFamily: fonts.regular,
    fontSize: 15,
  },
  sendEdge: { borderRadius: 999, paddingBottom: 3 },
  send: { width: 46, height: 43, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
})
