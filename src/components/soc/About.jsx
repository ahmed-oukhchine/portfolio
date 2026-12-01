import { FiBookOpen, FiGlobe, FiMapPin } from 'react-icons/fi'
import { useTranslation } from 'react-i18next'

import { FadeIn, Ghost } from '@/components/soc/Sections'

/*
 * whoami. The heading is the analyst's workflow, four steps in huge outlined
 * type that fill with light one by one as they scroll into place
 * ([data-fill], from useScrollFx); then the story and the analyst dossier.
 */

const STEPS = ['monitor', 'analyse', 'document', 'escalate']
const STRENGTHS = ['autonomy', 'criticalThinking', 'teamwork', 'adaptability']

function Workflow() {
    const { t } = useTranslation()
    const words = t('soc.about.title')
        .split(/\.\s*/)
        .filter(Boolean)
    return (
        <div className="flow">
            {/* The real heading, for screen readers; the picture is below. */}
            <h2 id="about-title" className="sr-only">
                {t('soc.about.title')}
            </h2>
            <ol className="flow-steps" aria-hidden="true">
                {STEPS.map((step, i) => (
                    <li key={step} className="flow-step" data-fill>
                        <span className="flow-num">0{i + 1}</span>
                        <span className="flow-word" data-text={`${words[i]}.`}>
                            {words[i]}.
                        </span>
                        <span className="flow-caption">{t(`soc.about.flow.${step}`)}</span>
                    </li>
                ))}
            </ol>
        </div>
    )
}

function Dossier() {
    const { t } = useTranslation()
    const tiles = [
        { icon: FiMapPin, label: t('soc.about.card.location'), value: t('soc.hero.facts.locationValue') },
        { icon: FiBookOpen, label: t('soc.about.card.education'), value: t('soc.about.card.educationValue') },
        { icon: FiGlobe, label: t('soc.about.card.languages'), value: t('soc.about.card.languagesValue') },
    ]
    return (
        <FadeIn className="dossier spot tilt" delay={0.1}>
            <span className="dossier-scan" aria-hidden="true" />
            <div className="dossier-head">
                <span>{t('soc.about.dossier')}</span>
                <span>AO-2026-N1</span>
            </div>
            <p className="dossier-name">{t('common.brandName')}</p>
            <p className="dossier-role">
                <span className="pulse" aria-hidden="true" />
                {t('soc.about.card.roleValue')}
            </p>
            <dl className="dossier-tiles">
                {tiles.map(({ icon: Icon, label, value }) => (
                    <div key={label} className="dossier-tile">
                        <Icon aria-hidden="true" />
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                    </div>
                ))}
            </dl>
            <div className="dossier-strengths">
                <p>{t('soc.about.card.strengths')}</p>
                <ul>
                    {STRENGTHS.map((key) => (
                        <li key={key}>{t(`about.strengths.${key}`)}</li>
                    ))}
                </ul>
            </div>
            <div className="dossier-foot" aria-hidden="true">
                <span className="dossier-bars">
                    {Array.from({ length: 28 }, (_, i) => (
                        <i key={i} style={{ '--i': i }} />
                    ))}
                </span>
                <span>whoami · 01</span>
            </div>
        </FadeIn>
    )
}

export function About() {
    const { t } = useTranslation()
    return (
        <section id="about" className="section" data-depth aria-labelledby="about-title">
            <Ghost text={t('soc.about.eyebrow')} />
            <p className="eyebrow flow-eyebrow">01 · {t('soc.about.eyebrow')}</p>
            <Workflow />
            <div className="about">
                <FadeIn className="about-text">
                    <p>{t('soc.about.p1')}</p>
                    <p>{t('soc.about.p2')}</p>
                    <p>{t('soc.about.p3')}</p>
                </FadeIn>
                <Dossier />
            </div>
        </section>
    )
}
