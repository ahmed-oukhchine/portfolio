import { useTranslation } from 'react-i18next'

import { BrandMark } from '@/components/brand/BrandMark'
import { LanguageToggle } from '@/components/i18n/LanguageToggle'
import { Container } from '@/components/ui/Container'

export function SiteHeader() {
  const { t } = useTranslation()

  return (
    <header className="relative z-20">
      <Container className="flex items-center justify-between gap-4 py-5 sm:py-6">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-panel text-primary shadow-glow">
            <BrandMark className="size-6" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-semibold tracking-tight text-ink sm:text-base">
              {t('common.brandName')}
            </p>
            <p className="hidden truncate text-[10px] uppercase tracking-[0.2em] text-muted sm:block">
              {t('common.brandRole')}
            </p>
          </div>
        </div>
        <LanguageToggle />
      </Container>
    </header>
  )
}
