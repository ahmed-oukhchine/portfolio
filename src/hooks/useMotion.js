import { useEffect, useState, useSyncExternalStore } from 'react'

/*
 * Two small motion helpers, so the site does not need a motion library:
 *   usePrefersReducedMotion()  the OS "reduce motion" setting, live
 *   useInViewOnce(ref, margin) true once the element has entered the viewport
 */

const QUERY = '(prefers-reduced-motion: reduce)'

function subscribe(callback) {
    const media = window.matchMedia(QUERY)
    media.addEventListener('change', callback)
    return () => media.removeEventListener('change', callback)
}

export function usePrefersReducedMotion() {
    return useSyncExternalStore(
        subscribe,
        () => window.matchMedia(QUERY).matches,
        () => false,
    )
}

export function useInViewOnce(ref, margin = '0px 0px -60px 0px') {
    const [inView, setInView] = useState(false)

    useEffect(() => {
        const node = ref.current
        if (!node || inView) return undefined
        if (typeof IntersectionObserver === 'undefined') {
            // Very old browsers: just show everything.
            const id = requestAnimationFrame(() => setInView(true))
            return () => cancelAnimationFrame(id)
        }
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setInView(true)
                    observer.disconnect()
                }
            },
            { rootMargin: margin },
        )
        observer.observe(node)
        return () => observer.disconnect()
    }, [ref, margin, inView])

    return inView
}
