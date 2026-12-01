import { Fragment, useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { useInViewOnce } from '@/hooks/useMotion'

import { AnalystBadge } from '@/components/soc/AnalystBadge'
import { HeroName } from '@/components/soc/HeroName'
import { RotatingTagline } from '@/components/soc/HeroMotion'

/* ---------- Shared pieces ---------- */

/** Fades a block in once, as it enters the viewport. */
export function FadeIn({ children, delay = 0, className, as: Tag = 'div', style, ...rest }) {
    const ref = useRef(null)
    const shown = useInViewOnce(ref)
    return (
        <Tag
            {...rest}
            ref={ref}
            className={className ? `fade ${className}` : 'fade'}
            data-shown={shown}
            style={delay ? { ...style, transitionDelay: `${delay}s` } : style}
        >
            {children}
        </Tag>
    )
}

/**
 * A title whose words rise out of a mask one after another when it comes
 * into view (driven by the parent .fade's data-shown). Screen readers get the
 * plain sentence.
 */
export function SplitWords({ text }) {
    const words = text.split(' ')
    return (
        <span className="split">
            <span className="sr-only">{text}</span>
            {words.map((word, i) => (
                <Fragment key={`${word}-${i}`}>
                    <span className="split-word" aria-hidden="true">
                        <span style={{ '--i': i }}>{word}</span>
                    </span>
                    {i < words.length - 1 ? ' ' : null}
                </Fragment>
            ))}
        </span>
    )
}

/** A giant outlined word behind a section, sliding sideways with the scroll. */
export function Ghost({ text }) {
    return (
        <span className="ghost" data-parallax aria-hidden="true">
            {text}
        </span>
    )
}

/* ---------- Hero ---------- */

export function Hero() {
    const { t } = useTranslation()
    return (
        <section id="home" className="hero" data-depth aria-labelledby="hero-title">
            <FadeIn>
                <p className="eyebrow">{t('soc.hero.eyebrow')}</p>
                <h1 id="hero-title" tabIndex={-1}>
                    <HeroName text={t('common.brandName')} />
                    <RotatingTagline />
                </h1>
                <p className="lede">{t('soc.hero.lede')}</p>
                <div className="cta">
                    <a className="btn btn-primary" href="#projects">
                        {t('soc.hero.primary')} →
                    </a>
                    <a className="btn" href="#contact">
                        {t('soc.hero.secondary')}
                    </a>
                </div>
                <dl className="facts">
                    {['location', 'education', 'languages'].map((key) => (
                        <div key={key}>
                            <dt>{t(`soc.hero.facts.${key}`)}</dt>
                            <dd>{t(`soc.hero.facts.${key}Value`)}</dd>
                        </div>
                    ))}
                </dl>
            </FadeIn>
            <FadeIn delay={0.12} className="hero-console">
                <AnalystBadge />
            </FadeIn>
        </section>
    )
}

/* ---------- whoami ---------- */
