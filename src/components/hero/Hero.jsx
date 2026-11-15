import { motion, useReducedMotion } from 'framer-motion'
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

const EASE = [0.16, 1, 0.3, 1]

const copyVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.09, delayChildren: 0.05 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: EASE },
  },
}

export function Hero() {
  const { t } = useTranslation()
  const prefersReducedMotion = useReducedMotion()

  const copyAnimation = prefersReducedMotion
    ? {}
    : { initial: 'hidden', animate: 'visible', variants: copyVariants }
  const itemAnimation = prefersReducedMotion ? {} : { variants: itemVariants }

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
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-1/3 -z-10 size-[28rem] rounded-full bg-primary/5 blur-3xl"
        animate={
          prefersReducedMotion
            ? undefined
            : { x: [0, 28, 0], y: [0, -20, 0], scale: [1, 1.06, 1] }
        }
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-10 -z-10 size-[32rem] rounded-full bg-secondary/5 blur-3xl"
        animate={
          prefersReducedMotion
            ? undefined
            : { x: [0, -24, 0], y: [0, 24, 0], scale: [1, 1.08, 1] }
        }
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent"
        animate={prefersReducedMotion ? undefined : { opacity: [0.45, 0.9, 0.45] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
      />

      <Container className="pb-16 sm:pb-20 lg:pb-24">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16">
          <motion.div {...copyAnimation}>
            <motion.div {...itemAnimation}>
              <Badge dot>{t('hero.eyebrow')}</Badge>
            </motion.div>

            <motion.h1
              {...itemAnimation}
              className="mt-6 max-w-3xl font-display text-display text-ink"
            >
              {t('hero.title')}
            </motion.h1>

            <motion.p
              {...itemAnimation}
              className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg"
            >
              {t('hero.subtitle')}
            </motion.p>

            <motion.div
              {...itemAnimation}
              className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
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
            </motion.div>
          </motion.div>

          <HeroVisual />
        </div>

        <dl className="mt-10 grid gap-5 border-t border-line/70 pt-6 sm:mt-12 sm:grid-cols-3 sm:gap-6 lg:mt-14 lg:gap-10">
          {details.map(({ key, Icon }, index) => (
            <motion.div
              key={key}
              className="flex items-start gap-2.5"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.65 + index * 0.08, ease: EASE }}
            >
              <Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted/80">
                  {t(`hero.details.${key}Label`)}
                </dt>
                <dd className="mt-1 text-xs leading-relaxed text-ink/90">
                  {t(`hero.details.${key}`)}
                </dd>
              </div>
            </motion.div>
          ))}
        </dl>
      </Container>
    </section>
  )
}
