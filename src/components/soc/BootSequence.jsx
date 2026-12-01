import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { cases } from '@/data/cases'
import { skillCategories } from '@/data/skills'
import { useColorTheme } from '@/hooks/useColorTheme'
import { finishIntro, introPending, markIntroPlaying } from '@/utils/intro'

/*
 * The intro, the first thing on every visit (index.html decides, before the
 * first paint, by setting <html data-intro>; never with reduced motion).
 *
 *   SignalIntro  "signal from noise": a storm of particles, a scan beam,
 *              the name locking out of the noise and landing on the real
 *              page title. Needs WebGL and a capable device.
 *   TextBoot   the console start-up lines. Fallback for everything else,
 *              and if the 3D chunk fails to load.
 *
 * Both are decoration: hidden from screen readers, skipped by any key,
 * click or tap. The page underneath is already rendered.
 */

function supportsWebGL() {
    try {
        const canvas = document.createElement('canvas')
        return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
    } catch {
        return false
    }
}

function isWeakDevice() {
    const { deviceMemory, hardwareConcurrency, connection } = navigator
    if (connection?.saveData) return true
    if (typeof deviceMemory === 'number' && deviceMemory < 4) return true
    if (typeof hardwareConcurrency === 'number' && hardwareConcurrency <= 2) return true
    return false
}

function useBootLines() {
    const { t } = useTranslation()
    return [
        { tag: '>', text: t('soc.boot.init') },
        { tag: 'ok', text: t('soc.boot.cases', { count: cases.length }) },
        { tag: 'ok', text: t('soc.boot.services', { count: skillCategories.length }) },
        { tag: 'ok', text: t('soc.boot.queue') },
    ]
}

function BootLog({ lines, shown, extra }) {
    return (
        <ol>
            {lines.slice(0, shown).map((line) => (
                <li key={line.text} className={line.className}>
                    <span className={`boot-${line.tag === 'ok' ? 'ok' : line.tag === '!' ? 'alert' : 'prompt'}`}>
                        {line.tag === 'ok' ? '[ ok ]' : line.tag === '!' ? '[ !! ]' : '>'}
                    </span>{' '}
                    {line.text}
                </li>
            ))}
            {extra}
        </ol>
    )
}

/** Skip on any key, click or tap. */
function useSkip(onSkip) {
    const ref = useRef(onSkip)
    useEffect(() => {
        ref.current = onSkip
    })
    useEffect(() => {
        const skip = () => ref.current()
        window.addEventListener('keydown', skip)
        window.addEventListener('pointerdown', skip)
        return () => {
            window.removeEventListener('keydown', skip)
            window.removeEventListener('pointerdown', skip)
        }
    }, [])
}

/* ---------- Cinematic intro: signal from noise ---------- */

/*
 * The event stream down the left edge while the storm is scanned: the kind
 * of traffic a SOC screen scrolls through (decoration, generated on the fly).
 * Once the name is found, one line marks the signal and the stream stops.
 */
const FEED_MS = 85
const FEED_ROWS = 10

function feedLine(n, phase) {
    const r = (k) => Math.floor(Math.random() * k)
    const ip = () => `10.${20 + r(12)}.${r(255)}.${1 + r(253)}`
    const time = new Date().toISOString().slice(11, 23)
    const threat = phase === 'isolating' && Math.random() < 0.16
    if (threat) return { id: n, time, src: 'IDS', text: `${ip()} → threat dropped`, kind: 'alert' }
    const pick = [
        () => ({ src: 'ICMP', text: `echo ${ip()} reply ${2 + r(40)}ms` }),
        () => ({ src: 'SNMP', text: `ifOperStatus sw-${String(r(48)).padStart(2, '0')} up` }),
        () => ({ src: 'HTTP', text: `GET /api/${['auth', 'accounts', 'invoices', 'health'][r(4)]} ${[200, 200, 200, 304, 401][r(5)]}` }),
        () => ({ src: 'AUTH', text: `jwt verify uid=${1000 + r(8999)} ok` }),
        () => ({ src: 'SCAN', text: `${ip().replace(/\.\d+$/, '.0')}/24 ${r(30)} hosts` }),
    ][r(5)]()
    return { id: n, time, ...pick, kind: 'info' }
}

function SignalFeed({ phase }) {
    const { t } = useTranslation()
    const [lines, setLines] = useState([])
    const live = phase === 'arriving' || phase === 'scanning' || phase === 'isolating'
    const phaseRef = useRef(phase)
    useEffect(() => {
        phaseRef.current = phase
    })
    useEffect(() => {
        if (!live) return undefined
        let n = 0
        const id = window.setInterval(() => {
            n += 1
            setLines((current) => [...current.slice(-(FEED_ROWS - 1)), feedLine(`${Date.now()}-${n}`, phaseRef.current)])
        }, FEED_MS)
        return () => window.clearInterval(id)
    }, [live])
    // Once found, the stream stops on one line: the match.
    const found = !live && lines.length > 0
    const shown = found
        ? [...lines.slice(-(FEED_ROWS - 1)), { id: 'signal', time: lines[lines.length - 1].time, src: 'MATCH', text: t('soc.intro.feedMatch'), kind: 'ok' }]
        : lines
    return (
        <ol className="signal-feed">
            {shown.map((line) => (
                <li key={line.id} className={`is-${line.kind}`}>
                    <span className="sf-time">{line.time}</span>
                    <span className="sf-src">{line.src}</span>
                    <span className="sf-text">{line.text}</span>
                </li>
            ))}
        </ol>
    )
}

/** Under the name once it locks: access granted, then the role decrypts. */
const REVEAL_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*<>/'
function IdentityReveal({ phase }) {
    const { t } = useTranslation()
    const roleRef = useRef(null)
    const text = `${t('soc.badge.roleValue')} · ${t('soc.hero.facts.locationValue')}`
    const on = phase === 'found'
    useEffect(() => {
        const el = roleRef.current
        if (!on || !el) return undefined
        let frame = 0
        let begin = 0
        const DURATION = 900
        const DELAY = 260
        const step = (time) => {
            if (!begin) begin = time
            const p = (time - begin - DELAY) / DURATION
            let out = ''
            for (let i = 0; i < text.length; i += 1) {
                const lockAt = (i + 1) / text.length
                if (p >= lockAt || text[i] === ' ') out += text[i]
                else if (p > lockAt - 0.35) out += REVEAL_GLYPHS[Math.floor(Math.random() * REVEAL_GLYPHS.length)]
                else out += ' '
            }
            el.textContent = out
            if (p < 1) frame = requestAnimationFrame(step)
        }
        frame = requestAnimationFrame(step)
        return () => cancelAnimationFrame(frame)
    }, [on, text])
    return (
        <div className="signal-reveal">
            <span className="signal-granted">{t('soc.intro.granted')}</span>
            <span ref={roleRef} className="signal-role" />
        </div>
    )
}

/** Slow motion for checking the intro frame by frame: ?intro&introSpeed=0.2 */
function introSpeed() {
    const value = Number(new URLSearchParams(window.location.search).get('introSpeed'))
    return value > 0 && value <= 4 ? value : 1
}

/**
 * Where the real page title is: its font and each word's box, so the
 * particles can land exactly on it. Null when it is not on screen.
 */
function measureTitle() {
    const name = document.querySelector('.hero-name')
    const heading = name?.closest('h1')
    const node = name?.firstChild
    if (!name || !heading || node?.nodeType !== Node.TEXT_NODE) return null
    const style = getComputedStyle(heading)
    const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    const text = node.textContent
    const words = []
    const range = document.createRange()
    for (const match of text.matchAll(/\S+/g)) {
        range.setStart(node, match.index)
        range.setEnd(node, match.index + match[0].length)
        const rect = range.getBoundingClientRect()
        words.push({ text: match[0], left: rect.left, top: rect.top, height: rect.height })
    }
    range.detach?.()
    const visible = words.length && words.every((w) => w.top >= 0 && w.top + w.height <= window.innerHeight)
    return {
        text,
        font,
        letterSpacing: parseFloat(style.letterSpacing) || 0,
        words: visible ? words : null,
    }
}

const PARTICLES = () => (window.innerWidth < 700 ? 36000 : 80000)

function SignalIntro({ onFail }) {
    const { t, i18n } = useTranslation()
    const [theme] = useColorTheme()
    const canvasRef = useRef(null)
    const sceneRef = useRef(null)
    const clockRef = useRef(null)
    const countRef = useRef(null)
    const lockRef = useRef(null)
    const headRef = useRef(null)
    const [phase, setPhase] = useState('loading')

    useSkip(() => sceneRef.current?.skip())

    useEffect(() => {
        let cancelled = false
        let scene = null
        let failsafe = 0
        // The readout runs every frame, so it writes to the DOM directly.
        const format = new Intl.NumberFormat(i18n.resolvedLanguage)
        const onFrame = (time, scanned, hud) => {
            if (clockRef.current) clockRef.current.textContent = `T+${time.toFixed(2).padStart(5, '0')}`
            // The target box follows the name in 3D; the scan head rides the beam.
            const lock = lockRef.current
            if (lock && hud) {
                const pad = Math.max(24, hud.name.width * 0.035)
                const { left, top, width, height } = hud.name
                lock.style.transform = `translate(${(left - pad).toFixed(1)}px, ${(top - pad).toFixed(1)}px)`
                lock.style.width = `${(width + pad * 2).toFixed(1)}px`
                lock.style.height = `${(height + pad * 2).toFixed(1)}px`
            }
            const head = headRef.current
            if (head && hud) {
                head.style.transform = `translateX(${hud.beam.toFixed(1)}px)`
                head.lastChild.textContent = `${Math.round(scanned * 100)}%`
            }
            const count = countRef.current
            if (!count || !scene) return
            count.textContent =
                scanned < 1
                    ? `${t('soc.intro.events')} ${format.format(Math.round(scanned * scene.particleCount))} / ${format.format(scene.particleCount)}`
                    : `${t('soc.intro.signal')} ${format.format(scene.signalCount)} · ${t('soc.intro.noise')} ${format.format(scene.particleCount - scene.signalCount)}`
        }
        const run = async () => {
            // The title must be measured in its real font.
            const layout = measureTitle()
            if (layout && document.fonts?.load) {
                await Promise.race([
                    document.fonts.load(layout.font, layout.text),
                    new Promise((resolve) => setTimeout(resolve, 1200)),
                ]).catch(() => {})
            }
            const [{ createSignalScene }] = await Promise.all([import('./intro/signalScene')])
            if (cancelled || !canvasRef.current) return
            scene = createSignalScene(canvasRef.current, {
                layout: measureTitle() ?? layout,
                theme,
                speed: introSpeed(),
                onPhase: setPhase,
                onFrame,
                onDone: () => {
                    setPhase('out')
                    finishIntro()
                },
            })
            sceneRef.current = scene
            markIntroPlaying()
            // Safety net from the first frame: never hold the page much
            // longer than the intro itself.
            // (Off while testing with ?introSpeed, which can run very slowly.)
            if (!new URLSearchParams(window.location.search).has('introSpeed')) {
                failsafe = window.setTimeout(finishIntro, 11000)
            }
        }
        // If the 3D part takes too long to arrive, play the text boot instead.
        const slow = window.setTimeout(() => !sceneRef.current && onFail(), 5000)
        run().catch(onFail)
        return () => {
            cancelled = true
            window.clearTimeout(slow)
            window.clearTimeout(failsafe)
            scene?.dispose()
            sceneRef.current = null
        }
        // Read once: the intro is over before anyone switches theme.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const count = new Intl.NumberFormat(i18n.resolvedLanguage).format(PARTICLES())
    const status = {
        loading: t('soc.intro.arriving'),
        arriving: t('soc.intro.arriving'),
        scanning: t('soc.intro.scanning', { count }),
        isolating: t('soc.intro.isolating'),
        found: t('soc.intro.found'),
        landing: t('soc.intro.found'),
        out: t('soc.intro.found'),
    }[phase]

    return (
        <div className="signal" data-phase={phase} aria-hidden="true">
            <canvas ref={canvasRef} className="signal-canvas" />
            <div className="signal-vignette" />
            <div className="signal-bars">
                <i />
                <i />
            </div>
            <div ref={headRef} className="signal-head">
                <span>{t('soc.intro.scan')}</span>
                <b>0%</b>
            </div>
            <div ref={lockRef} className="signal-lock">
                <div className="signal-lock-box">
                    <i />
                    <i />
                    <i />
                    <i />
                    <span className="signal-lock-tag">
                        {t('soc.intro.locked')} · AO-2026-N1
                    </span>
                </div>
            </div>
            <span className="signal-sweep" />
            <SignalFeed phase={phase} />
            <IdentityReveal phase={phase} />
            <div className="signal-frame">
                <i />
                <i />
                <i />
                <i />
                <span className="signal-cross" />
            </div>
            <div className="signal-readout">
                <span className="signal-rec">REC</span>
                <span ref={clockRef}>T+00.00</span>
                <span ref={countRef} />
            </div>
            <div className="signal-hud">
                <span className="signal-host">ahmed@soc:~</span>
                <span className={`signal-status is-${phase}`}>{status}</span>
                <span className="signal-bar">
                    <span />
                </span>
            </div>
            <p className="signal-skip">{t('soc.boot.skip')}</p>
        </div>
    )
}

/* ---------- Text boot (fallback) ---------- */

const LINE_MS = 230
const HOLD_MS = 380
const EXIT_MS = 650

function TextBoot() {
    const { t } = useTranslation()
    const lines = [...useBootLines(), { tag: '>', text: t('soc.boot.online'), className: 'is-accent' }]
    const total = lines.length
    const [shown, setShown] = useState(0)
    const [leaving, setLeaving] = useState(false)

    useSkip(() => setLeaving(true))

    useEffect(() => {
        markIntroPlaying()
        const timers = []
        for (let i = 1; i <= total; i += 1) timers.push(window.setTimeout(() => setShown(i), i * LINE_MS))
        timers.push(window.setTimeout(() => setLeaving(true), total * LINE_MS + HOLD_MS))
        return () => timers.forEach(window.clearTimeout)
    }, [total])

    useEffect(() => {
        if (!leaving) return undefined
        const id = window.setTimeout(finishIntro, EXIT_MS)
        return () => window.clearTimeout(id)
    }, [leaving])

    return (
        <div className="boot" data-phase={leaving ? 'exit' : 'running'} aria-hidden="true">
            <div className="boot-box">
                <p className="boot-head">ahmed@soc:~ · {t('soc.boot.label')}</p>
                <BootLog lines={lines} shown={shown} />
                <div className="boot-bar">
                    <span style={{ transform: `scaleX(${shown / total})` }} />
                </div>
                <p className="boot-skip">{t('soc.boot.skip')}</p>
            </div>
        </div>
    )
}

/* ---------- Controller ---------- */

export function BootSequence() {
    const [mode, setMode] = useState(() => {
        if (!introPending()) return 'none'
        return supportsWebGL() && !isWeakDevice() ? 'dive' : 'text'
    })

    // Unmount once the intro has finished. Whatever happens, the page is
    // never held behind it for more than a few seconds.
    useEffect(() => {
        if (mode === 'none') return undefined
        // A beat later, so the particles can fade out over the real title.
        const onDone = () => window.setTimeout(() => setMode('none'), 700)
        window.addEventListener('intro:done', onDone)
        // The text boot finishes on its own; the 3D intro has its own safety net.
        const failsafe = mode === 'text' ? window.setTimeout(finishIntro, 9000) : 0
        return () => {
            window.removeEventListener('intro:done', onDone)
            window.clearTimeout(failsafe)
        }
    }, [mode])

    if (mode === 'dive') return <SignalIntro onFail={() => setMode('text')} />
    if (mode === 'text') return <TextBoot />
    return null
}
