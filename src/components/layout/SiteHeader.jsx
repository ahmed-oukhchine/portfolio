import { useEffect, useState } from 'react'
import { FiMenu, FiX } from 'react-icons/fi'
import { useTranslation } from 'react-i18next'

import { BrandMark } from '@/components/brand/BrandMark'
import { LanguageToggle } from '@/components/i18n/LanguageToggle'
import { MobileMenu } from '@/components/layout/MobileMenu'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { navigationLinks } from '@/data/navigation'

export function SiteHeader() {
  const { t } = useTranslation()
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    if (!menuOpen) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [menuOpen])

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-canvas/80 backdrop-blur-xl">
        <Container className="flex h-16 items-center justify-between gap-4 sm:h-20">
          <a href="#home" className="flex min-w-0 items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-panel text-primary shadow-glow">
              <BrandMark className="size-6" />
            </span>
            <span className="min-w-0">
              <span className="block truncate font-display text-sm font-semibold tracking-tight text-ink sm:text-base">
                {t('common.brandName')}
              </span>
              <span className="hidden truncate text-[10px] uppercase tracking-[0.14em] text-muted sm:block lg:hidden xl:block">
                {t('common.brandRole')}
              </span>
            </span>
          </a>

          <nav
            className="hidden items-center gap-0.5 lg:flex"
            aria-label={t('common.primaryNavigation')}
          >
            {navigationLinks.map(({ href, labelKey }) => (
              <a
                key={href}
                href={href}
                className="relative rounded-full px-2.5 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted transition after:absolute after:inset-x-2.5 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-primary after:transition-transform hover:text-ink hover:after:scale-x-100"
              >
                {t(labelKey)}
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden items-center sm:flex">
              <LanguageToggle />
            </div>
            <div className="hidden md:block">
              <Button as="a" href="#contact" size="sm">
                {t('nav.cta')}
              </Button>
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen((isOpen) => !isOpen)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? t('common.closeMenu') : t('common.openMenu')}
              className="grid size-10 place-items-center rounded-full border border-line bg-panel/70 text-ink transition hover:border-primary/50 hover:text-primary lg:hidden"
            >
              {menuOpen ? (
                <FiX className="size-4" aria-hidden="true" />
              ) : (
                <FiMenu className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </Container>
      </header>

      <MobileMenu id="mobile-menu" open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  )
}
