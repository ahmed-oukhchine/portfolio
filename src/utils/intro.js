/*
 * The intro's state lives on <html data-intro>:
 *   "running"  set by index.html before the first paint when the intro will
 *              play (every visit, unless reduced motion is on); a plain
 *              cover hides the page until the intro draws
 *   "playing"  the intro overlay is on screen (the cover is gone, so the
 *              page can show through the opening at the end)
 *   absent     done; `intro:done` has been dispatched
 */

export const introPending = () =>
    typeof document !== 'undefined' && Boolean(document.documentElement.dataset.intro)

export function markIntroPlaying() {
    document.documentElement.dataset.intro = 'playing'
}

export function finishIntro() {
    if (!document.documentElement.dataset.intro) return
    delete document.documentElement.dataset.intro
    window.dispatchEvent(new Event('intro:done'))
}

/** Runs `callback` once the intro is over (right away if there is none). Returns a cancel function. */
export function afterIntro(callback) {
    if (!introPending()) {
        const id = requestAnimationFrame(callback)
        return () => cancelAnimationFrame(id)
    }
    window.addEventListener('intro:done', callback, { once: true })
    return () => window.removeEventListener('intro:done', callback)
}
