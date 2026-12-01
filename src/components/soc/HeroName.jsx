import { Fragment, useEffect, useRef, useState } from 'react'

import { usePrefersReducedMotion } from '@/hooks/useMotion'

/*
 * The hero name. While the intro plays it is plain text (the particles
 * measure it to land on it). Once the intro and the light sweep are done,
 * on a screen with a mouse, it splits into letters that respond to the
 * pointer: the letters near it rise, grow and light up.
 */

const RADIUS = 190

function useIntroDone() {
    const [done, setDone] = useState(() => !document.documentElement.hasAttribute('data-intro'))
    useEffect(() => {
        if (done) return undefined
        const root = document.documentElement
        const observer = new MutationObserver(() => {
            if (!root.hasAttribute('data-intro')) setDone(true)
        })
        observer.observe(root, { attributes: true, attributeFilter: ['data-intro'] })
        return () => observer.disconnect()
    }, [done])
    return done
}

export function HeroName({ text }) {
    const reduced = usePrefersReducedMotion()
    const introDone = useIntroDone()
    const [live, setLive] = useState(false)
    const ref = useRef(null)

    // Wait for the sweep of light (≈2.5 s) before going interactive.
    useEffect(() => {
        if (!introDone || reduced || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined
        const id = window.setTimeout(() => setLive(true), 2600)
        return () => window.clearTimeout(id)
    }, [introDone, reduced])

    useEffect(() => {
        if (!live) return undefined
        const letters = [...ref.current.querySelectorAll('.hn-l')]
        const force = letters.map(() => 0)
        let centres = []
        let pointer = null
        let frame = 0

        const measure = () => {
            centres = letters.map((letter) => {
                const r = letter.getBoundingClientRect()
                return { x: r.left + r.width / 2 + window.scrollX, y: r.top + r.height / 2 + window.scrollY }
            })
        }
        const tick = () => {
            frame = 0
            let moving = false
            letters.forEach((letter, i) => {
                let target = 0
                if (pointer && centres[i]) {
                    const d = Math.hypot(pointer.x - centres[i].x, pointer.y - centres[i].y)
                    target = Math.max(0, 1 - d / RADIUS) ** 1.6
                }
                const next = force[i] + (target - force[i]) * 0.18
                if (Math.abs(next - force[i]) > 0.001) moving = true
                force[i] = Math.abs(next) < 0.001 ? 0 : next
                letter.style.setProperty('--f', force[i].toFixed(3))
            })
            if (moving) frame = requestAnimationFrame(tick)
        }
        const wake = () => {
            if (!frame) frame = requestAnimationFrame(tick)
        }
        const onMove = (event) => {
            pointer = { x: event.clientX + window.scrollX, y: event.clientY + window.scrollY }
            wake()
        }
        const onLeave = () => {
            pointer = null
            wake()
        }

        measure()
        window.addEventListener('pointermove', onMove, { passive: true })
        document.documentElement.addEventListener('pointerleave', onLeave)
        window.addEventListener('resize', measure)
        document.fonts?.ready.then(measure)
        return () => {
            cancelAnimationFrame(frame)
            window.removeEventListener('pointermove', onMove)
            document.documentElement.removeEventListener('pointerleave', onLeave)
            window.removeEventListener('resize', measure)
        }
    }, [live, text])

    if (!live) return <span className="hero-name">{text}</span>

    return (
        <span ref={ref} className="hero-name" data-live="true">
            <span className="sr-only">{text}</span>
            <span aria-hidden="true">
                {text.split(' ').map((word, w, words) => (
                    <Fragment key={`${word}-${w}`}>
                        <span className="hn-word">
                            {[...word].map((char, i) => (
                                <span key={i} className="hn-l">
                                    {char}
                                </span>
                            ))}
                        </span>
                        {w < words.length - 1 ? ' ' : null}
                    </Fragment>
                ))}
            </span>
        </span>
    )
}
