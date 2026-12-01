import { useTranslation } from 'react-i18next'

import { skillCategories } from '@/data/skills'

/*
 * A status band, like the ticker on a SOC wall screen: every tool scrolls by
 * with a green "ready" dot. Decorative (the toolkit section lists the same
 * things), so it is hidden from screen readers. It pauses on hover and stands
 * still with reduced motion.
 */

const ITEMS = skillCategories.flatMap((category) => category.items)

export function Ticker() {
    const { t } = useTranslation()
    const row = ITEMS.map(({ id, name, nameKey }) => (
        <li key={id}>
            <span className="ticker-dot" />
            {name ?? t(nameKey)}
            <span className="ticker-state">{t('soc.toolkit.ready')}</span>
        </li>
    ))
    return (
        <div className="ticker" aria-hidden="true">
            <ul className="ticker-track">
                {row}
                {/* A second copy makes the loop seamless. */}
                {ITEMS.map(({ id, name, nameKey }) => (
                    <li key={`${id}-copy`}>
                        <span className="ticker-dot" />
                        {name ?? t(nameKey)}
                        <span className="ticker-state">{t('soc.toolkit.ready')}</span>
                    </li>
                ))}
            </ul>
        </div>
    )
}
