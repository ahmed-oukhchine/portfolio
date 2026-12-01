import { useEffect } from 'react'

import { play } from '@/utils/sound'

/*
 * Page-wide interaction effects, installed once:
 *
 *   - [data-scramble] text "decrypts" when the pointer lands on it.
 *   - UI sounds (when switched on): a tick on links and buttons, a click on
 *     press, a whoosh when any dialog opens or closes.
 */

const GLYPHS = 'abcdefghijklmnopqrstuvwxyz0123456789#$%&*<>/'
const SCRAMBLE_MS = 380
const TARGETS = 'a, button, [role="option"], summary'

function scramble(element) {
    const node = element.firstChild
    if (!node || node.nodeType !== Node.TEXT_NODE || element.childNodes.length !== 1) return
    if (element.dataset.scrambling) return
    element.dataset.scrambling = 'true'
    const text = node.nodeValue
    let begin = 0
    const step = (time) => {
        if (!begin) begin = time
        const p = Math.min(1, (time - begin) / SCRAMBLE_MS)
        if (p >= 1 || node.parentNode !== element) {
            if (node.parentNode === element) node.nodeValue = text
            delete element.dataset.scrambling
            return
        }
        let out = ''
        for (let i = 0; i < text.length; i += 1) {
            const lockAt = (i + 1) / text.length
            out += p >= lockAt || text[i] === ' ' ? text[i] : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
        }
        node.nodeValue = out
        requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
}

export function useInteractionFx(motion) {
    useEffect(() => {
        let lastTarget = null
        let lastTick = 0

        const onOver = (event) => {
            if (event.pointerType === 'touch') return
            const target = event.target.closest?.(TARGETS)
            if (!target || target === lastTarget) return
            lastTarget = target
            const now = performance.now()
            if (now - lastTick > 45) {
                lastTick = now
                play('tick')
            }
            if (motion) {
                const label = target.matches('[data-scramble]') ? target : target.querySelector('[data-scramble]')
                if (label) scramble(label)
            }
        }
        const onOut = (event) => {
            if (lastTarget && !lastTarget.contains(event.relatedTarget)) lastTarget = null
        }
        const onDown = (event) => {
            if (event.target.closest?.(TARGETS)) play('click')
        }

        // Any <dialog> opening or closing.
        const observer = new MutationObserver((records) => {
            for (const record of records) {
                if (record.target.tagName !== 'DIALOG') continue
                play(record.target.open ? 'open' : 'close')
            }
        })
        observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] })

        document.addEventListener('pointerover', onOver, { passive: true })
        document.addEventListener('pointerout', onOut, { passive: true })
        document.addEventListener('pointerdown', onDown, { passive: true })
        return () => {
            observer.disconnect()
            document.removeEventListener('pointerover', onOver)
            document.removeEventListener('pointerout', onOut)
            document.removeEventListener('pointerdown', onDown)
        }
    }, [motion])
}
