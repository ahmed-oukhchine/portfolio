import { useSyncExternalStore } from 'react'

/*
 * Light / dark theme: the device's.
 *
 * Every visit opens in the device's theme, and follows it live if the device
 * switches (e.g. automatic dark mode at sunset). The theme button overrides
 * it for the rest of the visit only (sessionStorage, per tab); the next visit
 * follows the device again, and so does a device switch.
 *
 * The theme lives on <html data-theme>, which a tiny script in index.html
 * sets before the page paints, so there is no flash of the wrong theme.
 */

const KEY = 'portfolio:theme'
const QUERY = '(prefers-color-scheme: light)'
const listeners = new Set()

const device = () => (window.matchMedia(QUERY).matches ? 'light' : 'dark')

function remember(theme) {
    try {
        if (theme) window.sessionStorage.setItem(KEY, theme)
        else window.sessionStorage.removeItem(KEY)
    } catch {
        // Storage blocked: the switch still applies, it is just not kept.
    }
}

function apply(theme) {
    const root = document.documentElement
    if (root.dataset.theme === theme) return
    root.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f3f5f9' : '#070b14')
    listeners.forEach((listener) => listener())
}

// One listener for the whole page: when the device switches theme, the site
// follows, and any choice made with the button gives way.
let watching = false
function watchDevice() {
    if (watching) return
    watching = true
    window.matchMedia(QUERY).addEventListener('change', () => {
        remember(null)
        apply(device())
    })
}

function subscribe(listener) {
    listeners.add(listener)
    watchDevice()
    return () => listeners.delete(listener)
}

const snapshot = () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

export function useColorTheme() {
    const theme = useSyncExternalStore(subscribe, snapshot, () => 'dark')
    const toggle = () => {
        const next = theme === 'light' ? 'dark' : 'light'
        // Back to the device's own theme: nothing to remember.
        remember(next === device() ? null : next)
        apply(next)
    }
    return [theme, toggle]
}
