import { SkipLink } from '@/components/ui/SkipLink'
import { useLanguageSync } from '@/hooks/useLanguageSync'
import { FoundationPage } from '@/pages/FoundationPage'

export default function App() {
  useLanguageSync()

  return (
    <>
      <SkipLink />
      <FoundationPage />
    </>
  )
}
