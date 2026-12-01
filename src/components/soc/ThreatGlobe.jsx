import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useColorTheme } from '@/hooks/useColorTheme'
import { usePrefersReducedMotion } from '@/hooks/useMotion'

/*
 * The contact globe (globe/globeScene.js): dotted continents and signals
 * arcing in to Nador from around the world. Sending the form fires signals
 * back out. It loads when the contact section comes near, runs only while
 * on screen, and is decoration: hidden from screen readers.
 */

function hasWebGL() {
    try {
        const canvas = document.createElement('canvas')
        return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
    } catch {
        return false
    }
}

export function ThreatGlobe() {
    const { t } = useTranslation()
    const [theme] = useColorTheme()
    const reduced = usePrefersReducedMotion()
    const [supported] = useState(hasWebGL)
    const [ready, setReady] = useState(false)
    const wrapRef = useRef(null)
    const canvasRef = useRef(null)
    const pinRef = useRef(null)

    useEffect(() => {
        const wrap = wrapRef.current
        if (!supported || reduced || !wrap) return undefined
        let scene = null
        let cancelled = false
        let visible = false

        const onPin = (x, y, facing) => {
            const pin = pinRef.current
            if (!pin) return
            pin.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
            pin.dataset.facing = facing
        }
        const load = () =>
            import('./globe/globeScene').then(({ createGlobeScene }) => {
                if (cancelled || !canvasRef.current) return
                scene = createGlobeScene(canvasRef.current, { theme, onPin })
                if (visible) scene.start()
                requestAnimationFrame(() => setReady(true))
            })

        let loading = null
        const observer = new IntersectionObserver(
            ([entry]) => {
                visible = entry.isIntersecting
                if (visible && !loading) loading = load().catch(() => {})
                if (scene) (visible ? scene.start : scene.stop)()
            },
            { rootMargin: '300px 0px' },
        )
        observer.observe(wrap)
        const onSend = () => scene?.send()
        window.addEventListener('contact:send', onSend)

        return () => {
            cancelled = true
            observer.disconnect()
            window.removeEventListener('contact:send', onSend)
            scene?.dispose()
            setReady(false)
        }
    }, [supported, reduced, theme])

    if (!supported || reduced) return null

    return (
        <div ref={wrapRef} className="globe" data-ready={ready} aria-hidden="true">
            <canvas key={theme} ref={canvasRef} />
            <div ref={pinRef} className="globe-pin">
                <span className="globe-pin-label">
                    <b>{t('soc.contact.globe.pin')}</b>
                    <small>35.17°N · 2.93°W</small>
                </span>
            </div>
            <p className="globe-hud">
                <span className="pulse" aria-hidden="true" />
                {t('soc.contact.globe.hud')}
            </p>
            <p className="globe-tip">{t('soc.contact.globe.drag')}</p>
        </div>
    )
}
