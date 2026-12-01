import { useTranslation } from 'react-i18next'

import { navigationLinks } from '@/data/navigation'
import { useActiveSection } from '@/hooks/useActiveSection'

/*
 * SectionRail: a slim HUD on the right edge (wide screens only). One tick per
 * section; the current one stretches and shows its name, so you always know
 * where you are and can jump anywhere.
 */

const SECTION_IDS = navigationLinks.map(({ href }) => href.slice(1))

export function SectionRail() {
    const { t } = useTranslation()
    const active = useActiveSection(SECTION_IDS)
    return (
        <nav className="rail" aria-label={t('soc.nav.label')}>
            <ol>
                {navigationLinks.map(({ href, labelKey }) => {
                    const on = active === href.slice(1)
                    return (
                        <li key={href}>
                            <a href={href} aria-current={on ? 'true' : undefined} data-on={on}>
                                <span className="rail-label" data-scramble>
                                    {t(labelKey)}
                                </span>
                                <span className="rail-tick" aria-hidden="true" />
                            </a>
                        </li>
                    )
                })}
            </ol>
        </nav>
    )
}
