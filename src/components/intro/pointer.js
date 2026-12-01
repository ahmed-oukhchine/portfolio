import { useEffect } from 'react'

/*
 * The cursor, shared by the glass shield (3D and CSS). x and y run from -1
 * to 1 across the viewport, y up. Touch is ignored: tilting under a finger
 * that is scrolling would only fight the scroll. One listener serves every
 * user and is removed when the last one unmounts.
 */

export const pointer = { x: 0, y: 0, active: false }

let users = 0

function onMove(event) {
    if (event.pointerType === 'touch') return
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1
    pointer.y = -((event.clientY / window.innerHeight) * 2 - 1)
    pointer.active = true
}

function onLeave() {
    pointer.active = false
}

export function usePointerTracking(enabled = true) {
    useEffect(() => {
        if (!enabled) return undefined
        users += 1
        if (users === 1) {
            window.addEventListener('pointermove', onMove, { passive: true })
            document.documentElement.addEventListener('pointerleave', onLeave)
        }
        return () => {
            users -= 1
            if (users === 0) {
                window.removeEventListener('pointermove', onMove)
                document.documentElement.removeEventListener('pointerleave', onLeave)
                pointer.active = false
            }
        }
    }, [enabled])
}
