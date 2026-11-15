import { FiGlobe } from 'react-icons/fi'
import { useTranslation } from 'react-i18next'

import { cn } from '@/utils/cn'

const languages = [
  { code: 'en', labelKey: 'common.english' },
  { code: 'fr', labelKey: 'common.french' },
]

export function LanguageToggle({ className }) {
  const { i18n, t } = useTranslation()
  const activeLanguage = (i18n.resolvedLanguage || i18n.language || 'en').slice(0, 2)

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-line bg-panel/70 p-1 backdrop-blur',
        className,
      )}
      role="group"
      aria-label={t('common.language')}
    >
      <FiGlobe className="ml-2 size-3.5 shrink-0 text-muted" aria-hidden="true" />
      {languages.map(({ code, labelKey }) => {
        const isActive = activeLanguage === code

        return (
          <button
            key={code}
            type="button"
            onClick={() => i18n.changeLanguage(code)}
            aria-pressed={isActive}
            aria-label={t('common.switchTo', { language: t(labelKey) })}
            className={cn(
              'rounded-full px-2.5 py-1.5 text-[10px] font-semibold tracking-[0.18em] transition',
              isActive
                ? 'bg-primary text-canvas'
                : 'text-muted hover:bg-panel-raised hover:text-ink',
            )}
          >
            <span aria-hidden="true">{t(`common.languageCodes.${code}`)}</span>
          </button>
        )
      })}
    </div>
  )
}
