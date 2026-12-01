import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { ToolSphere } from '@/components/soc/ToolSphere'
import { skillCategories } from '@/data/skills'
import { useColorTheme } from '@/hooks/useColorTheme'
import { usePrefersReducedMotion } from '@/hooks/useMotion'

/*
 * The toolkit viewport: the service constellation (toolkit/serviceScene.js),
 * with floating labels that follow the orbiting tools. Without WebGL, or
 * with reduced motion, the lighter CSS sphere stands in.
 *
 * Decoration beside the service board, which carries the same content.
 */

const TOOLS = skillCategories.flatMap((category, c) =>
    category.items.map((item) => ({ ...item, category: category.id, c })),
)

function hasWebGL() {
    try {
        const canvas = document.createElement('canvas')
        return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
    } catch {
        return false
    }
}

export function ServiceSpace({ active, hues, hovered, onPick, unitName }) {
    const { t } = useTranslation()
    const [theme] = useColorTheme()
    const reduced = usePrefersReducedMotion()
    const [supported] = useState(hasWebGL)
    const [ready, setReady] = useState(false)
    const wrapRef = useRef(null)
    const canvasRef = useRef(null)
    const sceneRef = useRef(null)
    const toolLabels = useRef([])
    const hubLabels = useRef([])
    const onPickRef = useRef(onPick)
    useEffect(() => {
        onPickRef.current = onPick
    })

    useEffect(() => {
        const wrap = wrapRef.current
        if (!supported || reduced || !wrap) return undefined
        let cancelled = false
        let visible = false
        let loading = null

        const place = (el, point, extra = '') => {
            if (!el) return
            el.style.transform = `translate3d(${point.x.toFixed(1)}px, ${point.y.toFixed(1)}px, 0) ${extra}`
            el.dataset.visible = point.visible
        }
        const onFrame = (tools, hubs) => {
            tools.forEach((point, i) => place(toolLabels.current[i], point))
            hubs.forEach((point, i) => place(hubLabels.current[i], point))
        }
        const load = () =>
            import('./toolkit/serviceScene').then(({ createServiceScene }) => {
                if (cancelled || !canvasRef.current) return
                const scene = createServiceScene(canvasRef.current, {
                    theme,
                    groups: skillCategories.map((category, i) => ({ hue: hues[i], count: category.items.length })),
                    onFrame,
                })
                sceneRef.current = scene
                if (visible) scene.start()
                requestAnimationFrame(() => setReady(true))
            })
        const observer = new IntersectionObserver(
            ([entry]) => {
                visible = entry.isIntersecting
                if (visible && !loading) loading = load().catch(() => {})
                const scene = sceneRef.current
                if (scene) (visible ? scene.start : scene.stop)()
            },
            { rootMargin: '200px 0px' },
        )
        observer.observe(wrap)
        const canvas = canvasRef.current
        const onClick = (event) => {
            const scene = sceneRef.current
            if (!scene) return
            const rect = canvas.getBoundingClientRect()
            const index = scene.pick(event.clientX - rect.left, event.clientY - rect.top)
            if (index >= 0) onPickRef.current(index)
        }
        canvas?.addEventListener('click', onClick)

        return () => {
            cancelled = true
            observer.disconnect()
            canvas?.removeEventListener('click', onClick)
            sceneRef.current?.dispose()
            sceneRef.current = null
            setReady(false)
        }
    }, [supported, reduced, theme, hues])

    useEffect(() => {
        sceneRef.current?.select(active)
    }, [active, ready])
    useEffect(() => {
        sceneRef.current?.highlight(hovered ?? -1)
    }, [hovered, ready])

    if (!supported || reduced) return <ToolSphere focus={skillCategories[active].id} legend={false} />

    return (
        <div ref={wrapRef} className="space-view" data-ready={ready} aria-hidden="true">
            <canvas key={theme} ref={canvasRef} />
            {skillCategories.map((category, i) => (
                <span
                    key={category.id}
                    ref={(el) => {
                        hubLabels.current[i] = el
                    }}
                    className="space-hub"
                    data-active={i === active}
                    style={{ '--hue': hues[i] }}
                >
                    {unitName(category.id)}
                </span>
            ))}
            {TOOLS.map((tool, i) => (
                <span
                    key={tool.id}
                    ref={(el) => {
                        toolLabels.current[i] = el
                    }}
                    className="space-tool"
                    data-active={tool.c === active}
                    data-hot={hovered === i}
                    style={{ '--hue': hues[tool.c] }}
                >
                    {tool.name ?? t(tool.nameKey)}
                </span>
            ))}
            <span className="space-tip">{t('soc.toolkit.fly')}</span>
        </div>
    )
}
