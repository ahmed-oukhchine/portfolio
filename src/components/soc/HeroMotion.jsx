import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { usePrefersReducedMotion } from '@/hooks/useMotion'

/*
 * RotatingTagline: the hero line cycles through what an analyst does, each
 * line "decrypting" into place.
 */

const HOLD_MS = 3200
const SCRAMBLE_MS = 620
const GLYPHS = 'abcdefghijklmnopqrstuvwxyz0123456789#$%&*<>/'

function scramble(text, progress) {
    let out = ''
    for (let i = 0; i < text.length; i += 1) {
        const char = text[i]
        const lockAt = 0.25 + (i / Math.max(1, text.length)) * 0.75
        out += progress >= lockAt || char === ' ' ? char : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
    }
    return out
}

export function RotatingTagline() {
    const { t } = useTranslation()
    const reduced = usePrefersReducedMotion()
    const lines = t('soc.hero.taglines', { returnObjects: true })
    const list = Array.isArray(lines) && lines.length ? lines : [t('soc.hero.tagline')]
    const [index, setIndex] = useState(0)
    const [display, setDisplay] = useState(null)
    const current = list[index % list.length]

    // Next line every few seconds (paused while the tab is hidden).
    useEffect(() => {
        if (reduced || list.length < 2) return undefined
        const id = window.setInterval(() => {
            if (!document.hidden) setIndex((value) => value + 1)
        }, HOLD_MS)
        return () => window.clearInterval(id)
    }, [reduced, list.length])

    // Scramble into each new line.
    useEffect(() => {
        if (reduced || index === 0) return undefined
        let frame = 0
        let begin = 0
        const step = (time) => {
            if (!begin) begin = time
            const p = (time - begin) / SCRAMBLE_MS
            if (p >= 1) {
                setDisplay(null)
                return
            }
            setDisplay(scramble(current, p))
            frame = requestAnimationFrame(step)
        }
        frame = requestAnimationFrame(step)
        return () => cancelAnimationFrame(frame)
    }, [index, current, reduced])

    return (
        <span className="tagline">
            {/* Screen readers get one stable line, not a changing one. */}
            <span className="sr-only">{list[0]}</span>
            <span aria-hidden="true">
                <span className="tagline-caret">›</span> {display ?? current}
                <span className="tagline-cursor" />
            </span>
        </span>
    )
}
