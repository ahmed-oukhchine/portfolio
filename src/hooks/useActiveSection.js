import { useEffect, useState } from 'react'

/*
 * Returns the id of the section currently crossing a thin band near the middle
 * of the viewport. `ids` must be a stable array (define it outside the component).
 */
export function useActiveSection(ids) {
    const [activeId, setActiveId] = useState(ids[0])

    useEffect(() => {
        const elements = ids.map((id) => document.getElementById(id)).filter(Boolean)
        if (!elements.length) return undefined

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) setActiveId(entry.target.id)
                })
            },
            { rootMargin: '-40% 0px -55% 0px' },
        )
        elements.forEach((element) => observer.observe(element))

        // The last section can be too short to reach the band, so handle the page bottom.
        const handleScroll = () => {
            const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
            if (atBottom) setActiveId(ids[ids.length - 1])
        }
        window.addEventListener('scroll', handleScroll, { passive: true })

        return () => {
            observer.disconnect()
            window.removeEventListener('scroll', handleScroll)
        }
    }, [ids])

    return activeId
}