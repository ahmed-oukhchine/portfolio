import { useEffect, useRef, useState } from 'react'
import { FiArrowUp, FiGithub, FiMail } from 'react-icons/fi'
import { useTranslation } from 'react-i18next'

import { contactDetails } from '@/data/contact'
import { navigationLinks } from '@/data/navigation'

/*
 * The page's finishing touches:
 *
 *   SocFooter  the sign-off: name and status, the sections, how to reach
 *              me (with the time in Nador), then the small print.
 *   BackToTop  a round button that appears once the hero is behind you; its
 *              ring fills with how far down the page you are. The same
 *              listener marks <html data-scrolled> so the header can firm up.
 */

function useNadorTime(locale) {
    const [now, setNow] = useState(() => new Date())
    useEffect(() => {
        const id = window.setInterval(() => setNow(new Date()), 30000)
        return () => window.clearInterval(id)
    }, [])
    return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Casablanca' }).format(now)
}

export function SocFooter() {
    const { t, i18n } = useTranslation()
    const time = useNadorTime(i18n.resolvedLanguage)
    return (
        <footer className="soc-footer">
            <div className="wrap foot-grid">
                <div className="foot-brand">
                    <p className="foot-name">{t('common.brandName')}</p>
                    <p className="foot-role">SOC Analyst N1 · {t('common.brandRole')}</p>
                    <p className="foot-status">
                        <span className="pulse" aria-hidden="true" />
                        {t('soc.status')}
                    </p>
                </div>
                <nav className="foot-nav" aria-label={t('soc.footer.sections')}>
                    <p className="foot-label">{t('soc.footer.sections')}</p>
                    <ul>
                        {navigationLinks.map(({ href, labelKey }) => (
                            <li key={href}>
                                <a href={href}>
                                    <span data-scramble>{t(labelKey)}</span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>
                <div className="foot-reach">
                    <p className="foot-label">{t('soc.footer.reach')}</p>
                    <a href={`mailto:${contactDetails.email}`}>
                        <FiMail aria-hidden="true" /> {contactDetails.email}
                    </a>
                    <a href={contactDetails.github} target="_blank" rel="noopener noreferrer">
                        <FiGithub aria-hidden="true" /> {contactDetails.githubLabel} ↗
                    </a>
                    <p className="foot-time">{t('soc.footer.local', { time })}</p>
                </div>
            </div>
            <div className="wrap foot-bottom">
                <span>
                    {t('soc.footer.prompt')} · © {new Date().getFullYear()} {t('common.brandName')}
                </span>
                <button type="button" onClick={() => window.dispatchEvent(new Event('terminal:open'))} title={t('soc.footer.terminal')}>
                    &gt;_ {t('soc.footer.openTerminal')}
                </button>
            </div>
        </footer>
    )
}

const RING = 2 * Math.PI * 22

export function BackToTop() {
    const { t } = useTranslation()
    const ringRef = useRef(null)
    const [shown, setShown] = useState(false)

    useEffect(() => {
        let frame = 0
        const update = () => {
            frame = 0
            const max = document.documentElement.scrollHeight - window.innerHeight
            const p = max > 0 ? window.scrollY / max : 0
            ringRef.current?.style.setProperty('stroke-dashoffset', (RING * (1 - p)).toFixed(1))
            setShown(window.scrollY > window.innerHeight * 0.9)
            document.documentElement.dataset.scrolled = window.scrollY > 40
        }
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update)
        }
        update()
        window.addEventListener('scroll', onScroll, { passive: true })
        window.addEventListener('resize', onScroll)
        return () => {
            cancelAnimationFrame(frame)
            window.removeEventListener('scroll', onScroll)
            window.removeEventListener('resize', onScroll)
        }
    }, [])

    return (
        <button
            type="button"
            className="to-top"
            data-shown={shown}
            tabIndex={shown ? 0 : -1}
            aria-hidden={!shown}
            aria-label={t('soc.footer.top')}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
            <svg viewBox="0 0 52 52" aria-hidden="true">
                <circle cx="26" cy="26" r="22" className="to-top-track" />
                <circle ref={ringRef} cx="26" cy="26" r="22" className="to-top-ring" strokeDasharray={RING} strokeDashoffset={RING} />
            </svg>
            <FiArrowUp aria-hidden="true" />
        </button>
    )
}
