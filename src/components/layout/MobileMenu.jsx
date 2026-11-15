import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'

import { LanguageToggle } from '@/components/i18n/LanguageToggle'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { navigationLinks } from '@/data/navigation'

export function MobileMenu({ id, open, onClose }) {
  const { t } = useTranslation()
  const prefersReducedMotion = useReducedMotion()

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          id={id}
          className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto border-t border-line/70 bg-canvas sm:top-20 lg:hidden"
          initial={prefersReducedMotion ? false : { opacity: 0, y: -12 }}
          animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        >
          <Container className="py-5">
            <nav aria-label={t('common.primaryNavigation')}>
              <ul className="space-y-1">
                {navigationLinks.map(({ href, labelKey }, index) => (
                  <li key={href}>
                    <a
                      href={href}
                      onClick={onClose}
                      className="flex items-center justify-between rounded-xl px-4 py-3 text-base font-medium text-ink transition hover:bg-panel"
                    >
                      <span>{t(labelKey)}</span>
                      <span className="font-mono text-[10px] tracking-wider text-muted">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-5 sm:hidden">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
                {t('common.language')}
              </span>
              <LanguageToggle />
            </div>

            <Button as="a" href="#contact" onClick={onClose} className="mt-4 w-full" size="lg">
              {t('nav.cta')}
            </Button>
          </Container>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
