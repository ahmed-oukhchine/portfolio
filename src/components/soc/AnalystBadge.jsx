import { useRef, useState } from 'react'
import { FiGithub, FiMail, FiRepeat } from 'react-icons/fi'
import { useTranslation } from 'react-i18next'

import { contactDetails } from '@/data/contact'
import { skillCategories } from '@/data/skills'
import { usePrefersReducedMotion } from '@/hooks/useMotion'

/*
 * The hero's centrepiece: an analyst access badge on a lanyard.
 *
 *   - It drops in and swings to rest when the page opens (CSS, after the
 *     intro).
 *   - It tilts in 3D toward the pointer, with a holographic foil and a glare
 *     that follow it.
 *   - Click (or the flip button) turns it over: the back carries the core
 *     toolkit and direct contact links.
 *
 * Every line on it comes from the CV. The barcode is decorative.
 */

const FRONT_TOOLS = ['nmap', 'wireshark', 'metasploit', 'zap', 'kali', 'snmp', 'icmp', 'linux']
const TOOLS = skillCategories
    .flatMap((category) => category.items)
    .filter((item) => FRONT_TOOLS.includes(item.id))

/** Decorative barcode bars, derived from the name so they never change. */
function barcode(text) {
    const bars = []
    let x = 0
    for (const char of text.repeat(2)) {
        const code = char.charCodeAt(0)
        const width = 1 + (code % 3)
        bars.push({ x, width })
        x += width + 1 + ((code >> 2) % 3)
    }
    return { bars, width: x }
}
const BARS = barcode('AHMED OUKHCHINE SOC')

function Monogram() {
    return (
        <svg className="badge-mono" viewBox="0 0 48 48" aria-hidden="true">
            <path d="M24 3 42 13.5v21L24 45 6 34.5v-21Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <text x="24" y="29.5" textAnchor="middle">
                AO
            </text>
        </svg>
    )
}

export function AnalystBadge() {
    const { t } = useTranslation()
    const reduced = usePrefersReducedMotion()
    const cardRef = useRef(null)
    const [flipped, setFlipped] = useState(false)

    // Tilt and foil follow the pointer over the card.
    const onMove = (event) => {
        if (reduced || event.pointerType === 'touch') return
        const card = cardRef.current
        const rect = card.getBoundingClientRect()
        const px = (event.clientX - rect.left) / rect.width
        const py = (event.clientY - rect.top) / rect.height
        card.style.setProperty('--rx', `${((0.5 - py) * 22).toFixed(2)}deg`)
        card.style.setProperty('--ry', `${((px - 0.5) * 26).toFixed(2)}deg`)
        card.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`)
        card.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`)
        card.dataset.active = 'true'
    }
    const onLeave = () => {
        const card = cardRef.current
        card.style.setProperty('--rx', '0deg')
        card.style.setProperty('--ry', '0deg')
        card.dataset.active = 'false'
    }
    // A click on the card turns it, unless it was on a link or a button.
    const onClick = (event) => {
        if (event.target instanceof Element && event.target.closest('a, button')) return
        setFlipped((value) => !value)
    }

    const rows = [
        ['role', t('soc.badge.roleValue')],
        ['base', t('soc.hero.facts.locationValue')],
        ['education', t('soc.hero.facts.educationValue')],
        ['languages', t('soc.hero.facts.languagesValue')],
    ]

    return (
        <div className="badge-stage">
            <div className="badge-rig">
                <div className="badge-strap" aria-hidden="true">
                    <span>{'AHMED@SOC · ANALYST · '.repeat(6)}</span>
                </div>
                <div className="badge-clip" aria-hidden="true" />
                <div
                    ref={cardRef}
                    className="badge-card"
                    data-flipped={flipped}
                    onPointerMove={onMove}
                    onPointerLeave={onLeave}
                    onClick={onClick}
                >
                    {/* Front */}
                    <section className="badge-face badge-front" aria-label={t('soc.badge.label')} aria-hidden={flipped}>
                        <span className="badge-slot" aria-hidden="true" />
                        <header className="badge-top">
                            <Monogram />
                            <span>
                                <strong>SOC ACCESS</strong>
                                <small>ID · AO-2026-N1</small>
                            </span>
                            <span className="badge-chip" aria-hidden="true" />
                        </header>
                        <div className="badge-name">
                            <span className="badge-kicker">{t('soc.badge.analyst')}</span>
                            <p className="badge-title">{t('common.brandName')}</p>
                            <p>{t('soc.hero.eyebrow')}</p>
                        </div>
                        <dl className="badge-rows">
                            {rows.map(([key, value]) => (
                                <div key={key}>
                                    <dt>{t(`soc.badge.${key}`)}</dt>
                                    <dd>{value}</dd>
                                </div>
                            ))}
                        </dl>
                        <footer className="badge-bottom">
                            <span className="badge-status">
                                <span className="pulse" aria-hidden="true" />
                                {t('soc.badge.status')}
                            </span>
                            <svg className="badge-barcode" viewBox={`0 0 ${BARS.width} 24`} preserveAspectRatio="none" aria-hidden="true">
                                {BARS.bars.map((bar) => (
                                    <rect key={bar.x} x={bar.x} width={bar.width} height="24" />
                                ))}
                            </svg>
                        </footer>
                        <button type="button" className="badge-flip" onClick={() => setFlipped(true)} aria-label={t('soc.badge.flip')} tabIndex={flipped ? -1 : 0}>
                            <FiRepeat aria-hidden="true" />
                        </button>
                        <span className="badge-foil" aria-hidden="true" />
                        <span className="badge-glare" aria-hidden="true" />
                    </section>

                    {/* Back */}
                    <section className="badge-face badge-back" aria-label={t('soc.badge.back')} aria-hidden={!flipped}>
                        <span className="badge-slot" aria-hidden="true" />
                        <p className="badge-kicker">{t('soc.badge.toolkit')}</p>
                        <ul className="badge-tools">
                            {TOOLS.map(({ id, name, nameKey, icon: Icon }) => (
                                <li key={id}>
                                    <Icon aria-hidden="true" />
                                    {name ?? t(nameKey)}
                                </li>
                            ))}
                        </ul>
                        <p className="badge-kicker">{t('soc.badge.reach')}</p>
                        <div className="badge-links">
                            <a href={`mailto:${contactDetails.email}`} tabIndex={flipped ? 0 : -1}>
                                <FiMail aria-hidden="true" /> {contactDetails.email}
                            </a>
                            <a href={contactDetails.github} target="_blank" rel="noopener noreferrer" tabIndex={flipped ? 0 : -1}>
                                <FiGithub aria-hidden="true" /> {contactDetails.githubLabel}
                            </a>
                        </div>
                        <p className="badge-note">{t('soc.badge.note')}</p>
                        <button type="button" className="badge-flip" onClick={() => setFlipped(false)} aria-label={t('soc.badge.flipBack')} tabIndex={flipped ? 0 : -1}>
                            <FiRepeat aria-hidden="true" />
                        </button>
                        <span className="badge-foil" aria-hidden="true" />
                        <span className="badge-glare" aria-hidden="true" />
                    </section>
                </div>
            </div>
            <p className="badge-hint" aria-hidden="true">
                {t('soc.badge.hint')}
            </p>
        </div>
    )
}
