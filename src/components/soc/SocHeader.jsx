import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { LanguageToggle } from '@/components/i18n/LanguageToggle'
import { PaletteButton } from '@/components/soc/CommandPalette'
import { SoundToggle } from '@/components/soc/SoundToggle'
import { ThemeToggle } from '@/components/soc/ThemeToggle'
import { navigationLinks } from '@/data/navigation'
import { useActiveSection } from '@/hooks/useActiveSection'

const SECTION_IDS = navigationLinks.map(({ href }) => href.slice(1))
const NAV_LINKS = navigationLinks.filter(({ href }) => href !== '#home')

export function SocHeader() {
    const { t } = useTranslation()
    const active = useActiveSection(SECTION_IDS)
    const [open, setOpen] = useState(false)
    const progressRef = useRef(null)

    // Reading progress: a glowing line under the header.
    useEffect(() => {
        let frame = 0
        const update = () => {
            frame = 0
            const max = document.documentElement.scrollHeight - window.innerHeight
            progressRef.current?.style.setProperty('--progress', String(max > 0 ? window.scrollY / max : 0))
        }
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update)
        }
        update()
        window.addEventListener('scroll', onScroll, { passive: true })
        window.addEventListener('resize', onScroll)
        return () => {
            window.removeEventListener('scroll', onScroll)
            window.removeEventListener('resize', onScroll)
            cancelAnimationFrame(frame)
        }
    }, [])

    // Close the mobile menu with Escape.
    useEffect(() => {
        if (!open) return undefined
        const onKey = (event) => event.key === 'Escape' && setOpen(false)
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [open])

    const links = (onClick) =>
        NAV_LINKS.map(({ href, labelKey }) => (
            <a
                key={href}
                href={href}
                onClick={onClick}
                aria-current={active === href.slice(1) ? 'true' : undefined}
            >
                <span data-scramble>{t(labelKey)}</span>
            </a>
        ))

    return (
        <header className="soc-header">
            <div className="wrap">
                <a href="#home" className="soc-logo" aria-label={t('common.brandName')}>
                    ahmed<b>@soc</b>:~
                </a>
                <span className="status">
                    <span className="pulse" aria-hidden="true" />
                    {t('soc.status')}
                </span>
                <nav className="soc-nav" aria-label={t('common.primaryNavigation')}>
                    {links()}
                </nav>
                <div className="soc-header-tools">
                    <PaletteButton />
                    <SoundToggle />
                    <ThemeToggle />
                    <LanguageToggle />
                    <button
                        type="button"
                        className="soc-menu-btn"
                        aria-expanded={open}
                        aria-controls="soc-mobile-nav"
                        onClick={() => setOpen((value) => !value)}
                    >
                        {open ? '×' : '≡'} {t('soc.nav.menu')}
                    </button>
                </div>
            </div>
            <div ref={progressRef} className="scroll-progress" aria-hidden="true" />
            <nav
                id="soc-mobile-nav"
                className="soc-mobile-nav"
                data-open={open}
                aria-label={t('soc.nav.label')}
            >
                {links(() => setOpen(false))}
            </nav>
        </header>
    )
}
