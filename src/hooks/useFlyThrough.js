import { useEffect } from 'react'

import { scrollWarp } from '@/utils/scrollWarp'

/*
 * The transition between sections: the camera flies through the page.
 *
 *   arriving   a section rises from far behind: small, blurred and faint at
 *              the bottom of the screen, full size and sharp by the time its
 *              top nears the top of the screen
 *   leaving    as its end scrolls up the screen, it grows and fades past the
 *              viewer
 *
 * Applies to every [data-depth] section. Positions come from layout (not
 * the on-screen box, which includes the scaling) and every value eases
 * toward its target, so the motion glides whatever the wheel does. While a
 * section arrives, the 3D background warps (scrollWarp).
 *
 * A section at rest gets no transform or filter at all: a filter would stop
 * its frosted-glass panels from blurring what is behind them.
 */

const clamp01 = (v) => Math.min(1, Math.max(0, v))
const easeOut = (x) => 1 - (1 - x) ** 3

export function useFlyThrough(enabled = true) {
    useEffect(() => {
        if (!enabled) return undefined
        const sections = [...document.querySelectorAll('[data-depth]')]
        const state = new Map(sections.map((el) => [el, { enter: 1, leave: 0 }]))
        const narrow = window.matchMedia('(max-width: 760px)').matches
        let frame = 0

        const layoutTop = (el) => {
            let top = 0
            for (let node = el; node; node = node.offsetParent) top += node.offsetTop
            return top
        }
        const targets = (el) => {
            const vh = window.innerHeight
            const top = layoutTop(el) - window.scrollY
            const bottom = top + el.offsetHeight
            return {
                // 0 with its top at the bottom of the screen, 1 near the top.
                enter: clamp01((vh - top) / (vh * 0.85)),
                // 0 until its end passes 60% of the screen, 1 as it leaves.
                leave: clamp01((vh * 0.6 - bottom) / (vh * 0.6)),
            }
        }

        const apply = (el, { enter, leave }) => {
            const e = easeOut(enter)
            const l = leave ** 1.5
            if (e > 0.999 && l < 0.001) {
                el.style.removeProperty('transform')
                el.style.removeProperty('opacity')
                el.style.removeProperty('filter')
                return
            }
            const arriving = e < 0.999
            el.style.transformOrigin = arriving ? '50% 0%' : '50% 100%'
            const scale = arriving ? 0.78 + 0.22 * e : 1 + 0.45 * l
            el.style.transform = `scale(${scale.toFixed(4)})`
            el.style.opacity = (arriving ? 0.12 + 0.88 * e : 1 - l).toFixed(3)
            const blur = narrow ? 0 : arriving ? (1 - e) * 9 : l * 6
            if (blur > 0.05) el.style.filter = `blur(${blur.toFixed(2)}px)`
            else el.style.removeProperty('filter')
        }

        const tick = () => {
            frame = 0
            let moving = false
            let warp = 0
            sections.forEach((el) => {
                const goal = targets(el)
                const now = state.get(el)
                now.enter += (goal.enter - now.enter) * 0.12
                now.leave += (goal.leave - now.leave) * 0.12
                if (Math.abs(goal.enter - now.enter) < 0.0008) now.enter = goal.enter
                else moving = true
                if (Math.abs(goal.leave - now.leave) < 0.0008) now.leave = goal.leave
                else moving = true
                apply(el, now)
                // Warp peaks while a section is halfway through arriving.
                if (now.enter > 0 && now.enter < 1) warp = Math.max(warp, Math.sin(Math.PI * now.enter) * 0.75)
            })
            scrollWarp.value = warp
            if (moving) frame = requestAnimationFrame(tick)
        }
        const wake = () => {
            if (!frame) frame = requestAnimationFrame(tick)
        }

        // Start where the page is, without animating in from the defaults.
        sections.forEach((el) => {
            const goal = targets(el)
            Object.assign(state.get(el), goal)
            apply(el, goal)
        })
        window.addEventListener('scroll', wake, { passive: true })
        window.addEventListener('resize', wake)
        return () => {
            cancelAnimationFrame(frame)
            window.removeEventListener('scroll', wake)
            window.removeEventListener('resize', wake)
            scrollWarp.value = 0
            sections.forEach((el) => {
                ;['transform', 'transform-origin', 'opacity', 'filter'].forEach((name) => el.style.removeProperty(name))
            })
        }
    }, [enabled])
}
