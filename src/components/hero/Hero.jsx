import {
  FiArrowRight,
  FiBookOpen,
  FiGlobe,
  FiMapPin,
} from 'react-icons/fi'
import { useTranslation } from 'react-i18next'

import { HeroVisual } from '@/components/hero/HeroVisual'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'

const details = [
  { key: 'location', Icon: FiMapPin },
  { key: 'education', Icon: FiBookOpen },
  { key: 'languages', Icon: FiGlobe },
]

export function Hero() {
  const { t } = useTranslation()

  return (
    <section
      id="home"
      className="relative isolate flex min-h-svh scroll-mt-20 items-center overflow-hidden pt-24 sm:pt-28 lg:pt-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_18%_12%,rgb(34_211_238/0.14),transparent_34%),radial-gradient(circle_at_82%_20%,rgb(139_92_246/0.16),transparent_38%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.16] [background-image:linear-gradient(to_right,var(--color-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-line)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-1/3 -z-10 size-[28rem] rounded-full bg-primary/5 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-10 -z-10 size-[32rem] rounded-full bg-secondary/5 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent"
      />

      <Container className="pb-16 sm:pb-20 lg:pb-24">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16">
          <div>
            <Badge dot>{t('hero.eyebrow')}</Badge>

            <h1 className="mt-6 max-w-3xl font-display text-display text-ink">
              {t('hero.title')}
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              {t('hero.subtitle')}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button as="a" href="#projects" size="lg" className="group w-full sm:w-auto">
                {t('hero.primaryCta')}
                <FiArrowRight
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Button>
              <Button
                as="a"
                href="#contact"
                variant="secondary"
                size="lg"
                className="w-full sm:w-auto"
              >
                {t('hero.secondaryCta')}
              </Button>
            </div>
          </div>

          <HeroVisual />
        </div>

        <dl className="mt-10 grid gap-5 border-t border-line/70 pt-6 sm:mt-12 sm:grid-cols-3 sm:gap-6 lg:mt-14 lg:gap-10">
          {details.map(({ key, Icon }) => (
            <div key={key} className="flex items-start gap-2.5">
              <Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted/80">
                  {t(`hero.details.${key}Label`)}
                </dt>
                <dd className="mt-1 text-xs leading-relaxed text-ink/90">
                  {t(`hero.details.${key}`)}
                </dd>
              </div>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  )
}
