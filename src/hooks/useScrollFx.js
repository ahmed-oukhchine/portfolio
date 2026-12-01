import { useEffect } from 'react'

const clamp01 = (v) => Math.min(1, Math.max(0, v))

/*
 * Scroll-linked effects, from one listener for the whole page:
 *   [data-parallax]  gets --p: where it is in the viewport, -1 (below) →
 *                    0 (centred) → 1 (above); used by the giant section titles
 *   [data-draw]      gets --draw: 0 → 1 as it scrolls through the reading
 *                    line; used by the event log's line
 *   [data-fill]      gets --fill: 0 → 1 as it rises through the screen; the
 *                    whoami workflow words fill with light
 * Nothing runs with reduced motion: the CSS defaults are the resting state.
 */
export function useScrollFx(enabled = true) {
    useEffect(() => {
        if (!enabled) return undefined
        let frame = 0
        const update = () => {
            frame = 0
            const vh = window.innerHeight
            document.querySelectorAll('[data-parallax]').forEach((el) => {
                const rect = el.getBoundingClientRect()
                if (rect.bottom < -vh || rect.top > vh * 2) return
                const p = (vh / 2 - (rect.top + rect.height / 2)) / vh
                el.style.setProperty('--p', p.toFixed(4))
            })
            // Lines of type fill with light between 78% and 46% of the screen.
            document.querySelectorAll('[data-fill]').forEach((el) => {
                const rect = el.getBoundingClientRect()
                if (rect.bottom < -vh || rect.top > vh * 2) return
                const fill = clamp01((vh * 0.78 - rect.top) / (vh * 0.32))
                el.style.setProperty('--fill', fill.toFixed(4))
                el.dataset.lit = fill > 0.98
            })
            document.querySelectorAll('[data-draw]').forEach((el) => {
                const rect = el.getBoundingClientRect()
                const draw = Math.min(1, Math.max(0, (vh * 0.72 - rect.top) / rect.height))
                el.style.setProperty('--draw', draw.toFixed(4))
            })
        }
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update)
        }
        update()
        window.addEventListener('scroll', onScroll, { passive: true })
        window.addEventListener('resize', onScroll)
        return () => {
            window.removeEventListener('scroll', onScroll)
            window.removeEventListener('resize', onScroll)
            cancelAnimationFrame(frame)
        }
    }, [enabled])
}
