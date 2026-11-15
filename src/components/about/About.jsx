import { FiArrowRight } from 'react-icons/fi'
import { useTranslation } from 'react-i18next'

import { Badge } from '@/components/ui/Badge'
import { Container } from '@/components/ui/Container'
import { Reveal } from '@/components/ui/Reveal'

const strengths = ['autonomy', 'criticalThinking', 'teamwork', 'adaptability']
const facts = ['location', 'education', 'languages', 'focus']
const steps = ['observe', 'test', 'build']

export function About() {
  const { t } = useTranslation()

  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="relative scroll-mt-24 overflow-hidden border-t border-line/60 py-20 sm:py-24 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_88%_8%,rgb(139_92_246/0.12),transparent_34%),radial-gradient(circle_at_8%_88%,rgb(34_211_238/0.07),transparent_30%)]"
      />

      <Container>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-16">
          <Reveal>
            <Badge tone="neutral">{t('about.eyebrow')}</Badge>

            <h2
              id="about-title"
              className="mt-5 max-w-2xl font-display text-3xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-4xl lg:text-5xl"
            >
              {t('about.title')}
            </h2>

            <div className="mt-6 max-w-2xl space-y-5 text-sm leading-relaxed text-muted sm:text-base">
              <p>{t('about.intro')}</p>
              <p>{t('about.background')}</p>
              <p>{t('about.principles')}</p>
            </div>

            <div className="mt-8">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted/80">
                {t('about.strengthsLabel')}
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {strengths.map((key) => (
                  <li
                    key={key}
                    className="rounded-full border border-line bg-panel/60 px-3 py-1.5 text-xs text-ink/90"
                  >
                    {t(`about.strengths.${key}`)}
                  </li>
                ))}
              </ul>
            </div>

            <a
              href="#arsenal"
              className="group mt-8 inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-ink"
            >
              {t('about.cta')}
              <FiArrowRight
                className="size-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>
          </Reveal>

          <Reveal delay={0.1}>
            <article className="overflow-hidden rounded-card border border-line bg-panel/55 shadow-panel">
              <div className="flex items-center justify-between border-b border-line/80 px-5 py-3.5">
                <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted/80">
                  {t('about.panel.eyebrow')}
                </span>
                <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
              </div>

              <div className="relative overflow-hidden border-b border-line/80 px-5 py-8">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-[0.14] [background-image:linear-gradient(to_right,var(--color-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-line)_1px,transparent_1px)] [background-size:36px_36px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
                />
                <div className="relative mx-auto grid size-24 place-items-center rounded-full border border-primary/25 bg-canvas/80 text-primary shadow-glow sm:size-28">
                  <span
                    className="absolute inset-2 rounded-full border border-dashed border-primary/15"
                    aria-hidden="true"
                  />
                  <span className="font-display text-2xl font-semibold tracking-[0.08em] text-ink">
                    {t('about.panel.monogram')}
                  </span>
                </div>
                <h3 className="relative mt-4 text-center font-display text-lg font-semibold text-ink">
                  {t('common.brandName')}
                </h3>
                <p className="relative mt-1 text-center text-[10px] uppercase tracking-[0.16em] text-muted">
                  {t('common.brandRole')}
                </p>
              </div>

              <dl className="px-5 py-5 sm:px-6">
                {facts.map((key) => (
                  <div
                    key={key}
                    className="border-b border-line/60 py-3 first:pt-0 last:border-b-0 last:pb-0"
                  >
                    <dt className="text-[9px] font-semibold uppercase tracking-[0.18em] text-muted/70">
                      {t(`about.panel.${key}Label`)}
                    </dt>
                    <dd className="mt-1 text-xs leading-relaxed text-ink/90">
                      {t(`about.panel.${key}`)}
                    </dd>
                  </div>
                ))}
              </dl>
            </article>
          </Reveal>
        </div>

        <div className="mt-14 border-t border-line/70 pt-10 sm:mt-16 sm:pt-12">
          <Reveal>
            <Badge tone="neutral">{t('about.approach.eyebrow')}</Badge>
            <h3 className="mt-4 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              {t('about.approach.title')}
            </h3>
          </Reveal>

          <div className="mt-8 grid gap-3 md:grid-cols-3">
            {steps.map((key, index) => (
              <Reveal key={key} delay={index * 0.08}>
                <div className="h-full rounded-card border border-line bg-panel/40 p-5">
                  <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-primary/80">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h4 className="mt-3 font-display text-base font-semibold text-ink">
                    {t(`about.approach.${key}Title`)}
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    {t(`about.approach.${key}Text`)}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </Container>
    </section>
  )
}
