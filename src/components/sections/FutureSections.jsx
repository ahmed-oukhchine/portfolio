import { useTranslation } from 'react-i18next'

import { Badge } from '@/components/ui/Badge'
import { Container } from '@/components/ui/Container'
import { futureSections } from '@/data/futureSections'

export function FutureSections() {
  const { t } = useTranslation()

  return (
    <section
      className="relative border-t border-line/60 bg-canvas-soft/40"
      aria-labelledby="future-sections-title"
    >
      <Container className="py-14 sm:py-16">
        <div className="max-w-2xl">
          <Badge tone="neutral">{t('futureSections.eyebrow')}</Badge>
          <h2
            id="future-sections-title"
            className="mt-4 font-display text-2xl font-semibold text-ink sm:text-3xl"
          >
            {t('futureSections.title')}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {t('futureSections.description')}
          </p>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {futureSections.map(({ id, phase, titleKey, descriptionKey }) => (
            <div
              key={id}
              id={id}
              className="scroll-mt-28 rounded-card border border-line bg-panel/50 p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-ink">
                  {t(titleKey)}
                </h3>
                <Badge tone="neutral" className="shrink-0 whitespace-nowrap px-2">
                  {t('common.phaseLabel', { number: phase })}
                </Badge>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                {t(descriptionKey)}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-6 text-xs leading-relaxed text-muted/70">
          {t('futureSections.note')}
        </p>
      </Container>
    </section>
  )
}
