import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { pointer, usePointerTracking } from '@/components/intro/pointer'
import { NetworkField } from '@/components/soc/NetworkField'
import { useColorTheme } from '@/hooks/useColorTheme'
import { usePrefersReducedMotion } from '@/hooks/useMotion'
import { afterIntro } from '@/utils/intro'
import { scrollWarp } from '@/utils/scrollWarp'

/*
 * The page background. On capable devices: a 3D particle cloud that changes
 * shape for each section and bursts apart and reassembles between them
 * (space/spaceScene.js). Otherwise, or with reduced motion, the 2D network.
 *
 * The 3D scene loads after the intro, so the two never compete for the GPU.
 */

const SECTIONS = ['home', 'about', 'projects', 'arsenal', 'experience', 'contact']

function capable() {
    try {
        const canvas = document.createElement('canvas')
        if (!(canvas.getContext('webgl2') || canvas.getContext('webgl'))) return false
    } catch {
        return false
    }
    const { deviceMemory, hardwareConcurrency, connection } = navigator
    if (connection?.saveData) return false
    if (typeof deviceMemory === 'number' && deviceMemory < 4) return false
    if (typeof hardwareConcurrency === 'number' && hardwareConcurrency <= 2) return false
    return true
}

/**
 * Where the page is, as a shape index: 0 at the hero … 5 at contact. Each
 * section holds its shape while you read; the change happens as the next
 * section comes up (the last 40% of the way).
 */
/**
 * The interlude being scrolled through, if any: which section it leads to
 * (its index in SECTIONS), its name and heading, and how strongly the
 * particles should spell the name (0 → 1 → 0 as it passes).
 */
function readInterlude() {
    const vh = window.innerHeight
    let best = null
    document.querySelectorAll('[data-interlude]').forEach((el) => {
        const rect = el.getBoundingClientRect()
        if (rect.bottom < 0 || rect.top > vh) return
        const t = (vh - rect.top) / (rect.height + vh)
        // Forms early and holds through most of the gap.
        const rise = Math.min(1, Math.max(0, (t - 0.08) / 0.18))
        const fall = Math.min(1, Math.max(0, (t - 0.74) / 0.18))
        const amount = rise * rise * (3 - 2 * rise) * (1 - fall * fall * (3 - 2 * fall))
        if (!best || amount > best.amount) {
            best = { index: SECTIONS.indexOf(el.dataset.interlude), name: el.dataset.name, sub: el.dataset.sub, amount }
        }
    })
    return best
}

function readMorph() {
    const centre = window.innerHeight * 0.55
    const tops = SECTIONS.map((id) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity)
    for (let i = SECTIONS.length - 1; i >= 0; i -= 1) {
        if (tops[i] <= centre) {
            if (i === SECTIONS.length - 1) return i
            const span = tops[i + 1] - tops[i]
            const f = span > 0 ? (centre - tops[i]) / span : 0
            const x = Math.min(1, Math.max(0, (f - 0.6) / 0.4))
            return i + x
        }
    }
    return 0
}

export function SpaceBackground() {
    const { t } = useTranslation()
    const reduced = usePrefersReducedMotion()
    const [theme] = useColorTheme()
    const [use3D] = useState(capable)
    const canvasRef = useRef(null)
    const captionRef = useRef(null)
    const [ready, setReady] = useState(false)
    const [failed, setFailed] = useState(false)
    usePointerTracking(use3D && !reduced)

    useEffect(() => {
        if (!use3D || reduced || failed) return undefined
        let scene = null
        let cancelled = false
        // A jump to another section goes through light speed.
        const onJump = (event) => {
            const link = event.target.closest?.('a[href^="#"]')
            const id = link?.getAttribute('href').slice(1)
            if (id && SECTIONS.includes(id)) scene?.warp()
        }
        const cancelWait = afterIntro(() => {
            import('./space/spaceScene')
                .then(({ createSpaceScene }) => {
                    if (cancelled || !canvasRef.current) return
                    // The caption under the particle name follows the same interlude.
                    const getText = () => {
                        const text = readInterlude()
                        const caption = captionRef.current
                        if (caption) {
                            // Only near full strength, so it is gone before the heading arrives.
                            caption.style.opacity = Math.max(0, ((text?.amount ?? 0) - 0.55) / 0.45).toFixed(3)
                            if (text && caption.dataset.for !== text.name) {
                                caption.dataset.for = text.name
                                caption.lastChild.textContent = text.sub
                            }
                        }
                        return text
                    }
                    scene = createSpaceScene(canvasRef.current, {
                        theme,
                        getMorph: readMorph,
                        getWarp: () => scrollWarp.value,
                        getText,
                        pointer,
                    })
                    requestAnimationFrame(() => setReady(true))
                    document.addEventListener('click', onJump)
                })
                .catch(() => setFailed(true))
        })
        return () => {
            cancelled = true
            cancelWait()
            document.removeEventListener('click', onJump)
            scene?.dispose()
        }
    }, [use3D, reduced, failed, theme])

    if (!use3D || reduced || failed) return <NetworkField />

    return (
        <div className="space" data-ready={ready} aria-hidden="true">
            {/* A fresh canvas per theme: a WebGL context is not reused. */}
            <canvas key={theme} ref={canvasRef} />
            <p ref={captionRef} className="space-caption">
                <span>› {t('soc.interlude.entering')}</span>
                <span />
            </p>
        </div>
    )
}
