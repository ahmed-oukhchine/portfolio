import { SkipLink } from '@/components/ui/SkipLink'
import { useLanguageSync } from '@/hooks/useLanguageSync'
import { HomePage } from '@/pages/HomePage'

export default function App() {
  useLanguageSync()

  return (
    <>
      <SkipLink />
      <HomePage />
    </>
  )
}
