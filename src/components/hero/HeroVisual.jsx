import {
  FiActivity,
  FiCode,
  FiGlobe,
  FiServer,
  FiShield,
} from 'react-icons/fi'
import { useTranslation } from 'react-i18next'

import { BrandMark } from '@/components/brand/BrandMark'

const nodes = [
  { key: 'siren', position: 'left-1/2 top-[7%]', Icon: FiActivity },
  { key: 'icmp', position: 'left-[84%] top-[30%]', Icon: FiGlobe },
  { key: 'snmp', position: 'left-[78%] top-[72%]', Icon: FiServer },
  { key: 'soc', position: 'left-[22%] top-[72%]', Icon: FiShield },
  { key: 'react', position: 'left-[16%] top-[30%]', Icon: FiCode },
]

const lines = [
  { x2: '200', y2: '44' },
  { x2: '336', y2: '120' },
  { x2: '312', y2: '288' },
  { x2: '88', y2: '288' },
  { x2: '64', y2: '120' },
]

export function HeroVisual() {
  const { t } = useTranslation()

  return (
    <div className="relative mx-auto w-full max-w-[540px]">
      <div className="relative mx-auto aspect-square w-full">
        <div
          aria-hidden="true"
          className="absolute inset-[2%] rounded-full border border-line/60"
        />
        <div
          aria-hidden="true"
          className="absolute inset-[13%] rounded-full border border-primary/10"
        />
        <div
          aria-hidden="true"
          className="absolute inset-[26%] rounded-full border border-secondary/15"
        />
        <div
          aria-hidden="true"
          className="absolute inset-[38%] rounded-full border border-primary/20"
        />
        <div
          aria-hidden="true"
          className="absolute inset-[2%] rounded-full bg-[radial-gradient(circle_at_center,rgb(34_211_238/0.10),transparent_58%)]"
        />

        <span className="absolute left-3 top-3 font-mono text-[8px] uppercase tracking-[0.24em] text-muted/70 sm:left-4 sm:top-4">
          {t('hero.visualMeta')}
        </span>
        <span className="absolute right-3 top-3 font-mono text-[8px] uppercase tracking-[0.24em] text-muted/70 sm:right-4 sm:top-4">
          {t('hero.visualStatus')}
        </span>

        <svg
          viewBox="0 0 400 400"
          className="absolute inset-0 h-full w-full"
          fill="none"
          aria-hidden="true"
        >
          {lines.map(({ x2, y2 }) => (
            <line
              key={`${x2}-${y2}`}
              x1="200"
              y1="200"
              x2={x2}
              y2={y2}
              stroke="rgb(34 211 238 / 0.25)"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
          ))}
        </svg>

        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="relative grid size-20 place-items-center rounded-full border border-primary/30 bg-panel/90 text-primary shadow-glow sm:size-24">
            <span
              className="absolute inset-2 rounded-full border border-dashed border-primary/20"
              aria-hidden="true"
            />
            <BrandMark className="size-9 sm:size-11" />
          </div>
        </div>

        {nodes.map(({ key, position, Icon }) => (
          <div
            key={key}
            className={`absolute ${position} -translate-x-1/2 -translate-y-1/2`}
          >
            <div className="flex flex-col items-center gap-1.5">
              <span className="grid size-8 place-items-center rounded-full border border-primary/25 bg-panel/90 text-primary shadow-[0_0_24px_-6px_rgb(34_211_238/0.45)] sm:size-10">
                <Icon className="size-3.5 sm:size-4" aria-hidden="true" />
              </span>
              <span className="rounded-full border border-line bg-canvas/90 px-2 py-0.5 font-mono text-[8px] font-semibold tracking-[0.14em] text-muted sm:text-[9px]">
                {t(`hero.visualNodes.${key}`)}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mx-auto mt-5 flex w-full flex-col gap-2 rounded-xl border border-line bg-panel/60 px-4 py-3 backdrop-blur">
        <span className="inline-flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
          <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted sm:text-[10px] sm:tracking-[0.18em]">
            {t('hero.visualLabel')}
          </span>
        </span>
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted/80">
          {t('hero.visualFooter')}
        </span>
      </div>
    </div>
  )
}
