import { useEffect, useRef, useState } from 'react'

import { usePrefersReducedMotion } from '@/hooks/useMotion'

/*
 * A cursor companion for mouse users: a small dot on the pointer and a ring
 * that trails it, grows over anything clickable and shrinks on press. The
 * system cursor stays (so dialogs, text fields and accessibility tools work
 * as usual); this only adds to it.
 *
 * Buttons are magnetic: they lean a few pixels toward the pointer.
 *
 * Only on devices with a fine pointer that can hover, and never with
 * reduced motion.
 */

const INTERACTIVE = 'a, button, [role="button"], input, textarea, select, label, .spot'
const MAGNETIC = '.btn, .theme-toggle, .chip, .soc-logo'
const PULL = 0.28 // how far a magnetic button follows the pointer
const RANGE = 1.15 // magnetism reaches this far beyond the button's box

function finePointer() {
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches
}

export function Cursor() {
    const reduced = usePrefersReducedMotion()
    const [enabled] = useState(finePointer)
    const dotRef = useRef(null)
    const ringRef = useRef(null)

    useEffect(() => {
        if (!enabled || reduced) return undefined
        const dot = dotRef.current
        const ring = ringRef.current
        let x = -100
        let y = -100
        let rx = x
        let ry = y
        let frame = 0
        let magnet = null
        let visible = false

        const release = () => {
            if (magnet) magnet.style.translate = ''
            magnet = null
        }

        const onMove = (event) => {
            if (event.pointerType !== 'mouse') return
            x = event.clientX
            y = event.clientY
            if (!visible) {
                visible = true
                rx = x
                ry = y
                document.documentElement.dataset.cursor = 'on'
            }
            const target = event.target instanceof Element ? event.target : null
            ring.dataset.hover = target?.closest(INTERACTIVE) ? 'true' : 'false'

            // Magnetic buttons.
            const next = target?.closest(MAGNETIC) ?? null
            if (next !== magnet) release()
            if (next) {
                magnet = next
                const rect = next.getBoundingClientRect()
                const dx = x - (rect.left + rect.width / 2)
                const dy = y - (rect.top + rect.height / 2)
                if (Math.abs(dx) < (rect.width / 2) * RANGE && Math.abs(dy) < (rect.height / 2) * RANGE) {
                    next.style.translate = `${(dx * PULL).toFixed(1)}px ${(dy * PULL).toFixed(1)}px`
                }
            }
        }
        const onDown = () => (ring.dataset.down = 'true')
        const onUp = () => (ring.dataset.down = 'false')
        const onLeave = () => {
            visible = false
            release()
            delete document.documentElement.dataset.cursor
        }

        const tick = () => {
            frame = requestAnimationFrame(tick)
            rx += (x - rx) * 0.18
            ry += (y - ry) * 0.18
            dot.style.transform = `translate3d(${x}px, ${y}px, 0)`
            ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`
        }
        frame = requestAnimationFrame(tick)

        window.addEventListener('pointermove', onMove, { passive: true })
        window.addEventListener('pointerdown', onDown)
        window.addEventListener('pointerup', onUp)
        document.documentElement.addEventListener('pointerleave', onLeave)
        return () => {
            cancelAnimationFrame(frame)
            release()
            delete document.documentElement.dataset.cursor
            window.removeEventListener('pointermove', onMove)
            window.removeEventListener('pointerdown', onDown)
            window.removeEventListener('pointerup', onUp)
            document.documentElement.removeEventListener('pointerleave', onLeave)
        }
    }, [enabled, reduced])

    if (!enabled || reduced) return null
    return (
        <>
            <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
            <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
        </>
    )
}
