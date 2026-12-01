import { useEffect, useRef, useState } from 'react'
import { FiCheckCircle, FiGithub, FiInfo, FiZap } from 'react-icons/fi'
import { useTranslation } from 'react-i18next'

import { FadeIn, Ghost, SplitWords } from '@/components/soc/Sections'
import { SirenTopology } from '@/components/soc/SirenTopology'
import { caseNumber, cases, caseTypes } from '@/data/cases'

/*
 * Projects as case files, presented as a reel: on wide screens the section
 * pins and scrolling turns a 3D carousel of large case panels (a rail jumps
 * to any case); on phones and with reduced motion it is a row of cards to
 * swipe. Each case opens a native <dialog> with the full file (context /
 * action / outcome). A case can be linked directly: #projects/siren.
 */

const HASH_PREFIX = '#projects/'

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*<>/'
const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Decodes `el`'s text from random characters, left to right. */
function decrypt(el, delay = 0, duration = 700) {
    const text = el.textContent
    const start = performance.now() + delay
    let frame = 0
    const step = (now) => {
        const p = Math.min(1, Math.max(0, (now - start) / duration))
        el.textContent = [...text]
            .map((char, i) => (char === ' ' || p * text.length > i ? char : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
            .join('')
        if (p < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => {
        cancelAnimationFrame(frame)
        el.textContent = text
    }
}

/*
 * Opening a case file, "declassified": a line of light stretches across the
 * middle of the file, the file opens up and down out of it, the title
 * decodes, the sections arrive one after another and a stamp lands. Closing
 * folds it back into the line. (CSS plays the staggered parts once
 * data-play is set; reduced motion gets a plain fade.)
 */
const SHUT = 'inset(49.5% 50% 49.5% 50% round 14px)'
const LINE = 'inset(49.5% 0% 49.5% 0% round 14px)'
const OPEN = 'inset(0% 0% 0% 0% round 14px)'

function unfold(dialog) {
    if (prefersReduced()) return () => {}
    dialog.dataset.play = 'true'
    dialog.animate([{ clipPath: SHUT }, { clipPath: LINE, offset: 0.4 }, { clipPath: OPEN }], {
        duration: 900,
        easing: 'cubic-bezier(.7, 0, .2, 1)',
    })
    const title = dialog.querySelector('#case-dialog-title')
    return title ? decrypt(title, 520) : () => {}
}

function fold(dialog) {
    if (prefersReduced()) return Promise.resolve()
    dialog.dataset.play = 'false'
    return dialog.animate([{ clipPath: OPEN }, { clipPath: LINE, offset: 0.55 }, { clipPath: SHUT }], {
        duration: 480,
        easing: 'cubic-bezier(.7, 0, .3, 1)',
        fill: 'forwards',
    }).finished
}

const STEP_ICONS = { context: FiInfo, action: FiZap, outcome: FiCheckCircle }
const DIALOG_HUES = { monitoring: '#22b8cf', security: '#ef5b5b', integrity: '#8b7cf6', web: '#2fbf71' }

function CaseDialog({ item, onClose }) {
    const { t } = useTranslation()
    const ref = useRef(null)
    const closing = useRef(false)

    useEffect(() => {
        const dialog = ref.current
        let stop = () => {}
        if (item && dialog && !dialog.open) {
            dialog.getAnimations().forEach((animation) => animation.cancel())
            dialog.showModal()
            dialog.scrollTop = 0
            stop = unfold(dialog)
        }
        if (!item && dialog?.open) dialog.close()
        return () => stop()
    }, [item])

    /** Folds the file away, then closes it. */
    const shut = async () => {
        const dialog = ref.current
        if (!dialog?.open || closing.current) return
        closing.current = true
        await fold(dialog).catch(() => {})
        dialog.close()
        dialog.getAnimations().forEach((animation) => animation.cancel())
        closing.current = false
    }

    const base = item ? `soc.cases.items.${item.id}` : ''
    const number = item ? caseNumber(item.id) : ''

    return (
        <dialog
            ref={ref}
            className="case-dialog"
            aria-labelledby="case-dialog-title"
            style={item ? { '--hue': DIALOG_HUES[item.type] } : undefined}
            onClose={onClose}
            onCancel={(event) => {
                // Escape: fold away first.
                event.preventDefault()
                shut()
            }}
            onClick={(event) => {
                // A click on the backdrop (the dialog element itself) closes it.
                if (event.target === ref.current) shut()
            }}
        >
            <span className="cf-line" aria-hidden="true" />
            {item ? (
                <>
                    <header className="cf-hero">
                        <span className="cf-bignum" aria-hidden="true">
                            {number.replace('CASE-', '')}
                        </span>
                        <div className="cf-topbar cf-step" style={{ '--d': 0 }}>
                            <span className="cf-id">{number}</span>
                            <span className="cf-type">{t(`soc.cases.types.${item.type}`)}</span>
                            <button type="button" className="icon-btn cf-close" onClick={shut} aria-label={t('soc.cases.close')}>
                                ×
                            </button>
                        </div>
                        <p className="cf-meta cf-step" style={{ '--d': 1 }}>
                            {t(`${base}.meta`)}
                        </p>
                        <h2 id="case-dialog-title" className="cf-title cf-step" style={{ '--d': 1 }}>
                            {t(`${base}.title`)}
                        </h2>
                        <p className="cf-summary cf-step" style={{ '--d': 2 }}>
                            {t(`${base}.summary`)}
                        </p>
                    </header>

                    <div className="cf-body">
                        <div className="cf-main">
                            {item.details ? (
                                <ol className="cf-steps">
                                    {['context', 'action', 'outcome'].map((key, i) => {
                                        const Icon = STEP_ICONS[key]
                                        return (
                                            <li key={key} className="cf-stepcard cf-step" style={{ '--d': 3 + i }}>
                                                <span className="cf-node" aria-hidden="true">
                                                    <Icon />
                                                </span>
                                                <div>
                                                    <h3>
                                                        <span aria-hidden="true">0{i + 1}</span> {t(`soc.cases.${key}`)}
                                                    </h3>
                                                    <p>{t(`${base}.${key}`)}</p>
                                                </div>
                                            </li>
                                        )
                                    })}
                                </ol>
                            ) : (
                                <p className="cf-pending cf-step" style={{ '--d': 3 }}>
                                    {t('soc.cases.pending')}
                                </p>
                            )}
                            {item.topology ? (
                                <div className="cf-topology cf-step" style={{ '--d': 6 }}>
                                    <SirenTopology caption={t('soc.cases.topology')} />
                                </div>
                            ) : null}
                        </div>

                        <aside className="cf-side cf-step" style={{ '--d': 4 }}>
                            <span className="cf-stamp" data-pending={!item.details} aria-hidden="true">
                                {t(item.details ? 'soc.cases.stamp' : 'soc.cases.stampPending')}
                            </span>
                            <dl className="cf-facts">
                                <div>
                                    <dt>{t('soc.cases.file.case')}</dt>
                                    <dd>{number}</dd>
                                </div>
                                <div>
                                    <dt>{t('soc.cases.file.type')}</dt>
                                    <dd className="cf-hue">{t(`soc.cases.types.${item.type}`)}</dd>
                                </div>
                                <div>
                                    <dt>{t('soc.cases.file.status')}</dt>
                                    <dd>
                                        <span className="cf-status" data-pending={!item.details} aria-hidden="true" />
                                        {t(item.details ? 'soc.cases.file.documented' : 'soc.cases.file.inProgress')}
                                    </dd>
                                </div>
                            </dl>
                            {item.stack.length ? (
                                <>
                                    <p className="cf-side-title">{t('soc.cases.stack')}</p>
                                    <ul className="cf-chips">
                                        {item.stack.map((name) => (
                                            <li key={name}>{name}</li>
                                        ))}
                                    </ul>
                                </>
                            ) : null}
                            {item.repo ? (
                                <a className="cf-repo" href={item.repo} target="_blank" rel="noopener noreferrer">
                                    <FiGithub aria-hidden="true" /> GitHub ↗
                                </a>
                            ) : null}
                        </aside>
                    </div>

                    <footer className="cf-foot cf-step" style={{ '--d': 8 }}>
                        <span>{t('soc.cases.file.classification')}</span>
                        <span aria-hidden="true">
                            <kbd>esc</kbd> {t('soc.cases.file.toClose')}
                        </span>
                    </footer>
                </>
            ) : null}
        </dialog>
    )
}

function caseFromHash() {
    const hash = typeof window === 'undefined' ? '' : window.location.hash
    if (!hash.startsWith(HASH_PREFIX)) return null
    return cases.find(({ id }) => id === hash.slice(HASH_PREFIX.length)) ?? null
}

const TYPE_HUES = { monitoring: '#22b8cf', security: '#ef5b5b', integrity: '#8b7cf6', web: '#2fbf71' }
const N = cases.length

/** Whether the reel is pinned and scroll-driven (wide screens, motion allowed). */
function useReelMode() {
    const query = '(min-width: 900px) and (prefers-reduced-motion: no-preference)'
    const [on, setOn] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
    useEffect(() => {
        const media = window.matchMedia(query)
        const onChange = () => setOn(media.matches)
        media.addEventListener('change', onChange)
        return () => media.removeEventListener('change', onChange)
    }, [])
    return on
}

/**
 * The reel: scrolling through the (tall) section turns a 3D carousel; the
 * case in the middle faces the viewer, the others turn away into depth.
 * Everything is written to the DOM directly, once per frame.
 */
function useReel(reelRef, panelsRef, enabled, setActive) {
    useEffect(() => {
        const reel = reelRef.current
        const panels = panelsRef.current
        if (!enabled || !reel) return undefined
        let frame = 0
        let last = -1
        let then = 0
        // Where the carousel is drawn: it glides toward where the scroll says
        // it should be, so the wheel's steps never show.
        let shown = null

        /** Where the scroll puts the carousel: a case index, fractional mid-swing. */
        const target = () => {
            const vh = window.innerHeight
            const rect = reel.getBoundingClientRect()
            const p = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height - vh)))
            // Each case holds in the middle for a while, then the next one
            // swings in: ease between whole positions.
            const raw = p * (N - 1)
            const whole = Math.min(N - 2, Math.floor(raw))
            const part = Math.min(1, Math.max(0, (raw - whole - 0.18) / 0.64))
            return { p, f: whole + part * part * (3 - 2 * part) }
        }

        const draw = ({ p, f }) => {
            const spacing = Math.min(window.innerWidth * 0.5, 720)
            panels.forEach((panel, i) => {
                if (!panel) return
                const o = i - f
                const a = Math.min(1, Math.abs(o))
                const side = Math.sign(o)
                // Beyond the neighbours, panels bunch up instead of flying off.
                const x = side * (Math.min(Math.abs(o), 1) * spacing + Math.max(0, Math.abs(o) - 1) * spacing * 0.32)
                panel.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(2)}px, 0, ${(-Math.min(Math.abs(o), 3) * 260).toFixed(2)}px) rotateY(${(-side * Math.min(Math.abs(o), 1.4) * 34).toFixed(3)}deg)`
                // Only the far ones fade; near ones dim under a veil (--on), so
                // nothing shows through the panel in front.
                panel.style.opacity = Math.max(0, 1 - Math.max(0, Math.abs(o) - 2) * 0.6).toFixed(3)
                panel.style.zIndex = String(100 - Math.round(Math.abs(o) * 10))
                panel.style.setProperty('--on', (1 - a).toFixed(3))
                // Which buttons it shows: the centred case opens, the cases
                // either side get a "view case" button on their visible edge.
                const place = Math.abs(o) < 0.5 ? 'center' : Math.abs(o) < 1.5 ? (o > 0 ? 'right' : 'left') : 'far'
                if (panel.dataset.side !== place) panel.dataset.side = place
            })
            reel.style.setProperty('--p', p.toFixed(4))
            const index = Math.round(f)
            if (index !== last) {
                last = index
                setActive(index)
            }
        }

        const tick = (now) => {
            frame = 0
            const goal = target()
            // Same feel at any refresh rate: close ~8% of the gap per 60 Hz frame.
            const dt = then ? Math.min(0.05, (now - then) / 1000) : 1 / 60
            then = now
            const k = 1 - Math.exp(-dt * 5)
            shown.f += (goal.f - shown.f) * k
            shown.p += (goal.p - shown.p) * k
            const settled = Math.abs(goal.f - shown.f) < 0.0005
            if (settled) Object.assign(shown, goal)
            draw(shown)
            if (settled) then = 0
            else frame = requestAnimationFrame(tick)
        }
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(tick)
        }
        shown = target()
        draw(shown)
        window.addEventListener('scroll', onScroll, { passive: true })
        window.addEventListener('resize', onScroll)
        return () => {
            cancelAnimationFrame(frame)
            window.removeEventListener('scroll', onScroll)
            window.removeEventListener('resize', onScroll)
            // Back to the swipe layout: drop the reel's inline values (not the
            // panel's own --hue).
            panels.forEach((panel) => {
                if (!panel) return
                ;['transform', 'opacity', 'z-index', '--on'].forEach((name) => panel.style.removeProperty(name))
            })
        }
    }, [reelRef, panelsRef, enabled, setActive])
}

/** Scrolls the page so that case `index` sits in the middle of the reel. */
function scrollToCase(reel, index) {
    if (!reel) return
    const vh = window.innerHeight
    let top = 0
    for (let node = reel; node; node = node.offsetParent) top += node.offsetTop
    const distance = reel.offsetHeight - vh
    window.scrollTo({ top: top + (distance * index) / (N - 1) + 1, behavior: 'smooth' })
}

export function Cases() {
    const { t } = useTranslation()
    const [openItem, setOpenItem] = useState(caseFromHash)
    const [active, setActive] = useState(0)
    const reelRef = useRef(null)
    const panelsRef = useRef([])
    const reelMode = useReelMode()
    useReel(reelRef, panelsRef, reelMode, setActive)

    // Keep the URL and the open case in step, so a case can be shared.
    useEffect(() => {
        const onHash = () => setOpenItem(caseFromHash())
        window.addEventListener('hashchange', onHash)
        return () => window.removeEventListener('hashchange', onHash)
    }, [])

    const open = (item) => {
        history.replaceState(null, '', `${HASH_PREFIX}${item.id}`)
        setOpenItem(item)
    }
    const close = () => {
        if (window.location.hash.startsWith(HASH_PREFIX)) history.replaceState(null, '', '#projects')
        setOpenItem(null)
    }

    const counts = caseTypes
        .map((type) => [type, cases.filter((item) => item.type === type).length])
        .filter(([, count]) => count)

    return (
        <section id="projects" className="section cases-section" data-depth aria-labelledby="cases-title">
            <Ghost text={t('soc.cases.eyebrow')} />
            <div className="cases-head">
                <FadeIn>
                    <p className="eyebrow">02 · {t('soc.cases.eyebrow')}</p>
                    <h2 id="cases-title" className="cases-title">
                        <SplitWords text={t('soc.cases.title')} />
                    </h2>
                </FadeIn>
                <FadeIn className="cases-count" delay={0.1}>
                    <p className="cases-total">
                        <strong>{String(N).padStart(2, '0')}</strong>
                        <span>{t('soc.cases.files')}</span>
                    </p>
                    <ul className="cases-types">
                        {counts.map(([type, count]) => (
                            <li key={type} style={{ '--hue': TYPE_HUES[type], '--share': count / N }}>
                                <span className="cases-type-bar" aria-hidden="true" />
                                {t(`soc.cases.filters.${type}`)}
                                <small>{count}</small>
                            </li>
                        ))}
                    </ul>
                </FadeIn>
            </div>

            <div ref={reelRef} className="reel" data-mode={reelMode ? 'pinned' : 'swipe'} style={{ '--n': N }}>
                <div className="reel-stage">
                    <div
                        className="reel-track"
                        onClick={(event) => {
                            // Click anywhere on a case and its file opens. Which case is
                            // decided by position, not by which element was hit: browsers
                            // hit-test tilted 3D panels unreliably (clicks there land on
                            // this track). On the centred case: that case. To its right or
                            // left: the next or previous one, which also comes to the middle.
                            if (event.target.closest('button')) return
                            if (!reelMode) {
                                const panel = event.target.closest('.reel-panel')
                                const index = panelsRef.current.indexOf(panel)
                                if (index >= 0) open(cases[index])
                                return
                            }
                            const centre = event.currentTarget.querySelector('.reel-panel[data-side="center"]')?.getBoundingClientRect()
                            if (!centre) return
                            const inside = event.clientX >= centre.left && event.clientX <= centre.right
                            const to = inside ? active : active + (event.clientX > centre.right ? 1 : -1)
                            if (to < 0 || to >= N) return
                            if (to !== active) scrollToCase(reelRef.current, to)
                            open(cases[to])
                        }}
                    >
                        {cases.map((item, i) => {
                            const base = `soc.cases.items.${item.id}`
                            return (
                                <article
                                    key={item.id}
                                    ref={(el) => {
                                        panelsRef.current[i] = el
                                    }}
                                    className="reel-panel"
                                    style={{ '--hue': TYPE_HUES[item.type] }}
                                    data-active={i === active}
                                    onFocus={() => {
                                        // Tabbing to a case off to the side brings it to the middle.
                                        if (reelMode && i !== active) scrollToCase(reelRef.current, i)
                                    }}
                                >
                                    <span className="reel-bignum" aria-hidden="true">
                                        {String(i + 1).padStart(3, '0')}
                                    </span>
                                    <div className="reel-top">
                                        <span className="reel-type">
                                            {t(`soc.cases.types.${item.type}`)}
                                            {item.featured ? ` · ${t('soc.cases.featured')}` : ''}
                                        </span>
                                        <span>{caseNumber(item.id)}</span>
                                    </div>
                                    <h3>{t(`${base}.title`)}</h3>
                                    <p className="reel-meta">{t(`${base}.meta`)}</p>
                                    <p className="reel-summary">{t(`${base}.summary`)}</p>
                                    {item.stack.length ? (
                                        <ul className="tag-list">
                                            {item.stack.map((name) => (
                                                <li key={name}>{name}</li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="reel-pending">{t('soc.cases.pending')}</p>
                                    )}
                                    <button type="button" className="reel-open" onClick={() => open(item)}>
                                        <span>{t('soc.cases.open')}</span>
                                        <span aria-hidden="true">→</span>
                                        <span className="sr-only">: {t(`${base}.title`)}</span>
                                    </button>
                                </article>
                            )
                        })}
                    </div>
                    {reelMode ? (
                        <div className="reel-rail">
                            <span className="reel-counter">
                                CASE <b>{String(active + 1).padStart(2, '0')}</b> / {String(N).padStart(2, '0')}
                            </span>
                            <ol>
                                {cases.map((item, i) => (
                                    <li key={item.id}>
                                        <button
                                            type="button"
                                            style={{ '--hue': TYPE_HUES[item.type] }}
                                            aria-current={i === active ? 'true' : undefined}
                                            aria-label={t(`soc.cases.items.${item.id}.title`)}
                                            onClick={() => scrollToCase(reelRef.current, i)}
                                        />
                                    </li>
                                ))}
                            </ol>
                            <span className="reel-hint" aria-hidden="true">
                                {t('soc.cases.scroll')} ↓
                            </span>
                            <span className="reel-progress" aria-hidden="true" />
                        </div>
                    ) : null}
                </div>
            </div>

            <CaseDialog item={openItem} onClose={close} />
        </section>
    )
}
