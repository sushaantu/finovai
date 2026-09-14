import { Redirect } from 'expo-router'
import { useSession } from '../src/session-context'

export default function Index() {
  const { email } = useSession()
  return <Redirect href={email ? '/(tabs)' : '/login'} />
}
