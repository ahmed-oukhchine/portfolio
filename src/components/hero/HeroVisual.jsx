import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion'
import {
  FiActivity,
  FiCode,
  FiGlobe,
  FiServer,
  FiShield,
} from 'react-icons/fi'
import { useTranslation } from 'react-i18next'

import { BrandMark } from '@/components/brand/BrandMark'

const EASE = [0.16, 1, 0.3, 1]
const HUB = { x: 200, y: 200 }

const nodes = [
  {
    key: 'siren',
    position: 'left-1/2 top-[7%]',
    Icon: FiActivity,
    x: 200,
    y: 44,
    delay: 0.7,
  },
  {
    key: 'icmp',
    position: 'left-[84%] top-[30%]',
    Icon: FiGlobe,
    x: 336,
    y: 120,
    delay: 0.82,
  },
  {
    key: 'snmp',
    position: 'left-[78%] top-[72%]',
    Icon: FiServer,
    x: 312,
    y: 288,
    delay: 0.94,
  },
  {
    key: 'soc',
    position: 'left-[22%] top-[72%]',
    Icon: FiShield,
    x: 88,
    y: 288,
    delay: 1.06,
  },
  {
    key: 'react',
    position: 'left-[16%] top-[30%]',
    Icon: FiCode,
    x: 64,
    y: 120,
    delay: 1.18,
  },
]

const rings = [
  {
    key: 'outer',
    inset: 'inset-[2%]',
    border: 'border-dashed border-line/40',
    duration: 90,
  },
  {
    key: 'signal',
    inset: 'inset-[13%]',
    border: 'border-primary/10',
    duration: 38,
    satellite:
      'bg-primary/80 shadow-[0_0_12px_2px_rgb(34_211_238/0.45)]',
  },
  {
    key: 'depth',
    inset: 'inset-[26%]',
    border: 'border-secondary/15',
    duration: 30,
    reverse: true,
    satellite:
      'bg-secondary/80 shadow-[0_0_12px_2px_rgb(139_92_246/0.4)]',
  },
  {
    key: 'inner',
    inset: 'inset-[38%]',
    border: 'border-primary/20',
  },
]

export function HeroVisual() {
  const { t } = useTranslation()
  const prefersReducedMotion = useReducedMotion()

  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [3, -3]), {
    stiffness: 120,
    damping: 20,
  })
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-4, 4]), {
    stiffness: 120,
    damping: 20,
  })

  const handlePointerMove = (event) => {
    if (prefersReducedMotion || event.pointerType !== 'mouse') return

    const bounds = event.currentTarget.getBoundingClientRect()
    pointerX.set((event.clientX - bounds.left) / bounds.width - 0.5)
    pointerY.set((event.clientY - bounds.top) / bounds.height - 0.5)
  }

  const resetPointer = () => {
    pointerX.set(0)
    pointerY.set(0)
  }

  return (
    <motion.div
      className="relative mx-auto w-full max-w-[540px]"
      initial={prefersReducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
    >
      <div
        className="relative mx-auto aspect-square w-full"
        style={{ perspective: 1000 }}
      >
        <motion.div
          className="absolute inset-0"
          style={prefersReducedMotion ? undefined : { rotateX, rotateY }}
        >
          <motion.div
            aria-hidden="true"
            className="absolute inset-0"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.1, delay: 0.15, ease: EASE }}
          >
            {rings.map(({ key, inset, border, duration, reverse, satellite }) => (
              <motion.div
                key={key}
                className={`absolute ${inset} rounded-full border ${border}`}
                animate={
                  prefersReducedMotion || !duration
                    ? undefined
                    : { rotate: reverse ? -360 : 360 }
                }
                transition={
                  duration
                    ? { duration, repeat: Infinity, ease: 'linear' }
                    : undefined
                }
              >
                {satellite ? (
                  <span
                    className={`absolute left-1/2 top-0 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ${satellite}`}
                  />
                ) : null}
              </motion.div>
            ))}

            <div className="absolute inset-[2%] rounded-full bg-[radial-gradient(circle_at_center,rgb(34_211_238/0.10),transparent_58%)]" />
          </motion.div>

          <span className="absolute left-3 top-3 font-mono text-[8px] uppercase tracking-[0.24em] text-muted/70 sm:left-4 sm:top-4">
            {t('hero.visualMeta')}
          </span>
          <span className="absolute right-3 top-3 font-mono text-[8px] uppercase tracking-[0.24em] text-muted/70 sm:right-4 sm:top-4">
            {t('hero.visualStatus')}
          </span>

          {!prefersReducedMotion && (
            <motion.div
              aria-hidden="true"
              className="absolute inset-x-[10%] h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
              initial={{ top: '10%', opacity: 0 }}
              animate={{ top: ['10%', '90%'], opacity: [0, 0.7, 0] }}
              transition={{
                duration: 7,
                delay: 2.2,
                repeat: Infinity,
                repeatDelay: 2,
                ease: 'easeInOut',
              }}
            />
          )}

          <svg
            viewBox="0 0 400 400"
            className="absolute inset-0 h-full w-full"
            fill="none"
            aria-hidden="true"
          >
            {nodes.map(({ key, x, y }, index) => (
              <motion.line
                key={`line-${key}`}
                x1={HUB.x}
                y1={HUB.y}
                x2={x}
                y2={y}
                stroke="rgb(34 211 238 / 0.25)"
                strokeWidth="1"
                strokeDasharray="4 6"
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.5 + index * 0.08, ease: EASE }}
              />
            ))}

            {!prefersReducedMotion &&
              nodes.map(({ key, x, y }, index) => (
                <motion.g
                  key={`pulse-${key}`}
                  initial={{ x: 0, y: 0, opacity: 0 }}
                  animate={{
                    x: [0, x - HUB.x],
                    y: [0, y - HUB.y],
                    opacity: [0, 1, 1, 0],
                  }}
                  transition={{
                    duration: 1.7,
                    delay: 1.7 + index * 0.45,
                    repeat: Infinity,
                    repeatDelay: 2.9,
                    ease: 'easeInOut',
                  }}
                >
                  <circle
                    cx={HUB.x}
                    cy={HUB.y}
                    r="5"
                    fill="rgb(34 211 238 / 0.18)"
                  />
                  <circle
                    cx={HUB.x}
                    cy={HUB.y}
                    r="2"
                    fill="rgb(34 211 238 / 0.95)"
                  />
                </motion.g>
              ))}
          </svg>

          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <motion.div
              className="relative grid size-20 place-items-center rounded-full border border-primary/30 bg-panel/90 text-primary shadow-glow sm:size-24"
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.82 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.65, ease: EASE }}
            >
              {!prefersReducedMotion && (
                <motion.span
                  className="absolute -inset-3 rounded-full border border-primary/25"
                  aria-hidden="true"
                  animate={{ scale: [1, 1.16, 1], opacity: [0.5, 0.08, 0.5] }}
                  transition={{
                    duration: 4.4,
                    delay: 1.8,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
              )}
              <motion.span
                className="absolute inset-2 rounded-full border border-dashed border-primary/20"
                aria-hidden="true"
                animate={prefersReducedMotion ? undefined : { rotate: 360 }}
                transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
              />
              <BrandMark className="size-9 sm:size-11" />
            </motion.div>
          </div>

          {nodes.map(({ key, position, Icon, delay }, index) => (
            <div
              key={key}
              className={`absolute ${position} -translate-x-1/2 -translate-y-1/2`}
            >
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.75 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay, ease: EASE }}
              >
                <motion.div
                  className="flex flex-col items-center gap-1.5"
                  animate={prefersReducedMotion ? undefined : { y: [0, -4, 0] }}
                  transition={{
                    duration: 5.5 + index * 0.5,
                    delay: delay + 0.4,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                >
                  <span className="grid size-8 place-items-center rounded-full border border-primary/25 bg-panel/90 text-primary shadow-[0_0_24px_-6px_rgb(34_211_238/0.45)] sm:size-10">
                    <Icon className="size-3.5 sm:size-4" aria-hidden="true" />
                  </span>
                  <span className="rounded-full border border-line bg-canvas/90 px-2 py-0.5 font-mono text-[8px] font-semibold tracking-[0.14em] text-muted sm:text-[9px]">
                    {t(`hero.visualNodes.${key}`)}
                  </span>
                </motion.div>
              </motion.div>
            </div>
          ))}
        </motion.div>
      </div>

      <motion.div
        className="mx-auto mt-5 flex w-full flex-col gap-2 rounded-xl border border-line bg-panel/60 px-4 py-3 backdrop-blur"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 1.2, ease: EASE }}
      >
        <span className="inline-flex items-center gap-2">
          <span className="relative flex size-1.5 shrink-0" aria-hidden="true">
            {!prefersReducedMotion && (
              <motion.span
                className="absolute inset-0 rounded-full bg-success/70"
                animate={{ scale: [1, 2.4], opacity: [0.6, 0] }}
                transition={{
                  duration: 2.4,
                  delay: 2,
                  repeat: Infinity,
                  ease: 'easeOut',
                }}
              />
            )}
            <span className="relative size-1.5 rounded-full bg-success" />
          </span>
          <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted sm:text-[10px] sm:tracking-[0.18em]">
            {t('hero.visualLabel')}
          </span>
        </span>
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted/80">
          {t('hero.visualFooter')}
        </span>
      </motion.div>
    </motion.div>
  )
}
