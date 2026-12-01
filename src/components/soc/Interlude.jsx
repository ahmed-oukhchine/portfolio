import { useTranslation } from 'react-i18next'

/*
 * The pause between two sections. While it scrolls past, the 3D background
 * gathers its particles into the next section's name (SpaceBackground reads
 * [data-interlude] and the scene spells it out), then they burst into that
 * section's shape as the section flies in.
 *
 * The text here is the fallback for when there is no 3D background (no
 * WebGL, reduced motion): then it shows as a quiet divider. Decoration
 * either way: the section's own heading follows.
 */

const KEYS = { about: 'about', projects: 'cases', arsenal: 'toolkit', experience: 'log', contact: 'contact' }

export function Interlude({ to }) {
    const { t } = useTranslation()
    const key = KEYS[to]
    return (
        <div
            className="interlude"
            data-interlude={to}
            data-name={t(`soc.${key}.eyebrow`)}
            data-sub={t(`soc.${key}.title`)}
            aria-hidden="true"
        >
            <p className="interlude-kicker">› {t('soc.interlude.entering')}</p>
            <p className="interlude-name">{t(`soc.${key}.eyebrow`)}</p>
            <p className="interlude-sub">{t(`soc.${key}.title`)}</p>
        </div>
    )
}
