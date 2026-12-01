import { useEffect } from 'react'

/*
 * Cursor spotlight: any element with the `spot` class gets --mx / --my set
 * to the pointer position inside it, and the CSS draws a soft light and a
 * glowing edge there, plus --rx / --ry for a 3D tilt. One listener for the
 * whole page; mouse and pen only.
 */
export function useSpotlight() {
    useEffect(() => {
        let frame = 0
        let event = null
        const update = () => {
            frame = 0
            const target = event.target instanceof Element ? event.target.closest('.spot') : null
            if (!target) return
            const rect = target.getBoundingClientRect()
            const x = event.clientX - rect.left
            const y = event.clientY - rect.top
            target.style.setProperty('--mx', `${x}px`)
            target.style.setProperty('--my', `${y}px`)
            // Tilt toward the cursor (used by cards that opt in with .tilt).
            target.style.setProperty('--ry', `${((x / rect.width - 0.5) * 7).toFixed(2)}deg`)
            target.style.setProperty('--rx', `${((0.5 - y / rect.height) * 7).toFixed(2)}deg`)
        }
        const onMove = (next) => {
            if (next.pointerType === 'touch') return
            event = next
            if (!frame) frame = requestAnimationFrame(update)
        }
        window.addEventListener('pointermove', onMove, { passive: true })
        return () => {
            window.removeEventListener('pointermove', onMove)
            cancelAnimationFrame(frame)
        }
    }, [])
}
