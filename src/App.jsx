import { SkipLink } from '@/components/ui/SkipLink'
import { useLanguageSync } from '@/hooks/useLanguageSync'
import { SocPage } from '@/pages/SocPage'

/*
 * The SOC console redesign. The previous "glass shield" version is still in
 * src/pages/HomePage.jsx (with src/styles/index.css); it is no longer loaded.
 */
export default function App() {
  useLanguageSync()

  return (
    <>
      <SkipLink />
      <SocPage />
    </>
  )
}
