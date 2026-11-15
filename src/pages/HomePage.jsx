import { Hero } from '@/components/hero/Hero'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { FutureSections } from '@/components/sections/FutureSections'

export function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content">
        <Hero />
        <FutureSections />
      </main>
    </>
  )
}
