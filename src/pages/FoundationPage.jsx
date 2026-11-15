import {
  FiActivity,
  FiCheckCircle,
  FiCode,
  FiGlobe,
  FiMonitor,
} from 'react-icons/fi'
import { useTranslation } from 'react-i18next'

import { SiteHeader } from '@/components/layout/SiteHeader'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Reveal } from '@/components/ui/Reveal'

const palette = [
  { key: 'canvas', value: '#05080F' },
  { key: 'panel', value: '#0B1424' },
  { key: 'line', value: '#1B2A44' },
  { key: 'ink', value: '#E8EFFF' },
  { key: 'muted', value: '#94A6C6' },
  { key: 'primary', value: '#22D3EE' },
  { key: 'secondary', value: '#8B5CF6' },
  { key: 'success', value: '#34D399' },
  { key: 'warning', value: '#FBBF24' },
  { key: 'danger', value: '#FB7185' },
]

const statusItems = [
  { key: 'stack', Icon: FiCode },
  { key: 'motion', Icon: FiActivity },
  { key: 'i18n', Icon: FiGlobe },
  { key: 'responsive', Icon: FiMonitor },
]

export function FoundationPage() {
  const { t } = useTranslation()

  return (
    <div className="relative isolate min-h-dvh overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_15%_0%,rgb(34_211_238/0.12),transparent_38%),radial-gradient(circle_at_85%_12%,rgb(139_92_246/0.13),transparent_36%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-20 [background-image:linear-gradient(to_right,var(--color-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-line)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]"
      />

      <SiteHeader />

      <main id="main-content">
        <Container className="pb-20 pt-10 sm:pt-16 lg:pb-28">
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] lg:gap-14">
            <Reveal>
              <Badge dot>{t('foundation.eyebrow')}</Badge>
              <h1 className="mt-6 max-w-4xl font-display text-display text-ink">
                {t('foundation.title')}
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
                {t('foundation.intro')}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button as="a" href="#components-title" size="lg">
                  {t('foundation.primaryAction')}
                </Button>
                <Button as="a" href="#type-title" size="lg" variant="secondary">
                  {t('foundation.secondaryAction')}
                </Button>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-muted/80">
                {t('foundation.previewNote')}
              </p>
            </Reveal>

            <Reveal delay={0.12}>
              <div className="rounded-card border border-line bg-panel/70 p-6 shadow-panel backdrop-blur">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-semibold text-ink">
                    {t('foundation.statusTitle')}
                  </h2>
                  <Badge tone="success" dot>
                    {t('foundation.phaseBadge')}
                  </Badge>
                </div>
                <ul className="mt-6 space-y-3.5">
                  {statusItems.map(({ key, Icon }) => (
                    <li
                      key={key}
                      className="flex items-start gap-3 text-sm leading-relaxed text-muted"
                    >
                      <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-primary/20 bg-primary/10 text-primary">
                        <Icon className="size-3.5" aria-hidden="true" />
                      </span>
                      <span>{t(`foundation.statusItems.${key}`)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>

          <section
            className="mt-20 border-t border-line pt-12 sm:mt-24"
            aria-labelledby="palette-title"
          >
            <Reveal>
              <div className="max-w-2xl">
                <h2
                  id="palette-title"
                  className="font-display text-2xl font-semibold text-ink sm:text-3xl"
                >
                  {t('foundation.sections.palette.title')}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                  {t('foundation.sections.palette.description')}
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {palette.map(({ key, value }) => (
                  <li
                    key={key}
                    className="rounded-xl border border-line bg-panel/60 p-3"
                  >
                    <div
                      className="h-14 rounded-lg border border-white/5"
                      style={{ backgroundColor: value }}
                    />
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-ink">
                        {t(`foundation.paletteLabels.${key}`)}
                      </span>
                      <span className="font-mono text-[9px] uppercase tracking-wider text-muted">
                        {value}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </Reveal>
          </section>

          <section
            className="mt-16 border-t border-line pt-12 sm:mt-20"
            aria-labelledby="type-title"
          >
            <Reveal>
              <div className="max-w-2xl">
                <h2
                  id="type-title"
                  className="font-display text-2xl font-semibold text-ink sm:text-3xl"
                >
                  {t('foundation.sections.typography.title')}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                  {t('foundation.sections.typography.description')}
                </p>
              </div>
            </Reveal>
            <div className="mt-8 grid gap-4 lg:grid-cols-2">
              <Reveal delay={0.06}>
                <div className="h-full rounded-card border border-line bg-panel/60 p-6 sm:p-8">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
                    {t('foundation.sections.typography.displayLabel')}
                  </p>
                  <p className="mt-5 font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">
                    {t('foundation.sections.typography.displaySample')}
                  </p>
                </div>
              </Reveal>
              <Reveal delay={0.12}>
                <div className="h-full rounded-card border border-line bg-panel/60 p-6 sm:p-8">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
                    {t('foundation.sections.typography.bodyLabel')}
                  </p>
                  <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">
                    {t('foundation.sections.typography.bodySample')}
                  </p>
                </div>
              </Reveal>
            </div>
          </section>

          <section
            className="mt-16 border-t border-line pt-12 sm:mt-20"
            aria-labelledby="components-title"
          >
            <Reveal>
              <div className="max-w-2xl">
                <h2
                  id="components-title"
                  className="font-display text-2xl font-semibold text-ink sm:text-3xl"
                >
                  {t('foundation.sections.components.title')}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                  {t('foundation.sections.components.description')}
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <div className="mt-8 rounded-card border border-line bg-panel/60 p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-3">
                  <Button>{t('foundation.primaryAction')}</Button>
                  <Button variant="secondary">
                    {t('foundation.secondaryAction')}
                  </Button>
                  <Badge dot>{t('foundation.sections.components.badge')}</Badge>
                </div>
                <div className="mt-7 grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-line bg-canvas-soft p-5">
                    <h3 className="font-display text-base font-semibold text-ink">
                      {t('foundation.sections.components.cardTitle')}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {t('foundation.sections.components.cardBody')}
                    </p>
                  </div>
                  <div className="rounded-xl border border-line bg-canvas-soft p-5">
                    <h3 className="font-display text-base font-semibold text-ink">
                      {t('foundation.statusTitle')}
                    </h3>
                    <ul className="mt-3 space-y-2 text-sm text-muted">
                      {statusItems.slice(0, 2).map(({ key }) => (
                        <li key={key} className="flex items-center gap-2">
                          <FiCheckCircle
                            className="size-3.5 shrink-0 text-success"
                            aria-hidden="true"
                          />
                          <span>{t(`foundation.statusItems.${key}`)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </Reveal>
          </section>

          <p className="mt-16 border-t border-line pt-6 text-xs leading-relaxed text-muted sm:text-sm">
            {t('foundation.note')}
          </p>
        </Container>
      </main>
    </div>
  )
}
