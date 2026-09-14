import { useId } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg'
import { fonts } from '../fonts'
import { useTheme } from '../theme-context'

const LOGO_PATH = 'M221.86 110.385C221.86 22.3852 333.86 -25.6148 393.86 38.3852C453.86 102.385 393.86 190.385 341.86 150.385C309.86 126.385 221.86 110.385 221.86 110.385ZM221.86 110.385C221.86 110.385 133.86 94.3852 93.86 70.3852C33.86 22.3852 -26.14 102.385 33.86 158.385C93.86 214.385 221.86 182.385 221.86 110.385Z'

export function InfinityMark({ width = 72, height = 33, strokeWidth = 22 }: { width?: number; height?: number; strokeWidth?: number }) {
  const rawId = useId().replace(/:/g, '')
  const gradientId = `finovai-mark-${rawId}`
  return (
    <Svg width={width} height={height} viewBox="0 0 428 196" fill="none">
      <Defs>
        <LinearGradient id={gradientId} x1="9" y1="9" x2="418" y2="9" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#2B7AE8" />
          <Stop offset="0.5" stopColor="#00D4AA" />
          <Stop offset="1" stopColor="#2B7AE8" />
        </LinearGradient>
      </Defs>
      <Path d={LOGO_PATH} stroke={`url(#${gradientId})`} strokeWidth={strokeWidth} strokeLinejoin="round" fill="none" />
    </Svg>
  )
}

export function BrandLockup({ size = 'lg' }: { size?: 'lg' | 'sm' }) {
  const { colors } = useTheme()
  const large = size === 'lg'
  return (
    <View style={styles.lockup}>
      <InfinityMark width={large ? 72 : 48} height={large ? 33 : 22} />
      <View style={styles.wordmark}>
        <Text style={[
          styles.word,
          { color: colors.ink, fontSize: large ? 42 : 28, lineHeight: large ? 42 : 28 },
        ]}
        >
          finov
        </Text>
        <Text style={[
          styles.word,
          { color: colors.accentBright, fontSize: large ? 42 : 28, lineHeight: large ? 42 : 28 },
        ]}
        >
          ai
        </Text>
      </View>
    </View>
  )
}

export function FinAvatar({ size = 32 }: { size?: number }) {
  const { colors } = useTheme()
  const mark = Math.round(size * 0.6)
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: colors.card }]}>
      <InfinityMark width={mark} height={Math.round(mark * 0.46)} strokeWidth={30} />
    </View>
  )
}

const styles = StyleSheet.create({
  lockup: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  wordmark: { flexDirection: 'row', alignItems: 'baseline' },
  word: { fontFamily: fonts.displayExtraBold, letterSpacing: -1.2 },
  avatar: { alignItems: 'center', justifyContent: 'center' },
})
