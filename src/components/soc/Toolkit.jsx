import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { FadeIn, Ghost, SplitWords } from '@/components/soc/Sections'
import { ServiceSpace } from '@/components/soc/ServiceSpace'
import { skillCategories } from '@/data/skills'

/*
 * Toolkit as a service control room. A typed `systemctl` command, then a
 * board of services (one per skill group) beside a viewport: a 3D
 * constellation of services where the camera flies to the selected one, its
 * tools orbiting it; the tools are listed below it.
 *
 * The board steps through the services on its own (each row's timer bar
 * fills, then the next one takes over); hovering pauses it, choosing a
 * service stops it. It is a tab list, so it works from the keyboard too.
 */

const HUES = ['#22b8cf', '#ef5b5b', '#8b7cf6', '#2fbf71', '#f2a93b']
const COMMAND = 'systemctl list-units --type=service'
const unitName = (id) => `${id.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}.service`

export function Toolkit() {
    const { t } = useTranslation()
    const [active, setActive] = useState(0)
    const [auto, setAuto] = useState(true)
    const [hovered, setHovered] = useState(null)
    const [inView, setInView] = useState(false)
    const roomRef = useRef(null)
    const tabsRef = useRef([])
    const category = skillCategories[active]
    const total = skillCategories.length
    // Tools are numbered across groups (as in the 3D scene).
    const firstTool = skillCategories.slice(0, active).reduce((sum, item) => sum + item.items.length, 0)

    // The timer only runs while the board is on screen.
    useEffect(() => {
        const room = roomRef.current
        if (!room) return undefined
        const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 })
        observer.observe(room)
        return () => observer.disconnect()
    }, [])

    const choose = (index, focus = false) => {
        setAuto(false)
        setActive(index)
        if (focus) tabsRef.current[index]?.focus()
    }
    // The command palette can ask for a category.
    useEffect(() => {
        const onShow = (event) => {
            const index = event.detail?.index
            if (typeof index !== 'number') return
            setAuto(false)
            setActive(index)
        }
        window.addEventListener('toolkit:show', onShow)
        return () => window.removeEventListener('toolkit:show', onShow)
    }, [])

    const onKeyDown = (event) => {
        const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key]
        if (step) {
            event.preventDefault()
            choose((active + step + total) % total, true)
        } else if (event.key === 'Home' || event.key === 'End') {
            event.preventDefault()
            choose(event.key === 'Home' ? 0 : total - 1, true)
        }
    }

    return (
        <section id="arsenal" className="section" data-depth aria-labelledby="toolkit-title">
            <Ghost text={t('soc.toolkit.eyebrow')} />
            <FadeIn className="sk-head">
                <p className="eyebrow">03 · {t('soc.toolkit.eyebrow')}</p>
                <p className="sk-cmd" aria-hidden="true" style={{ '--chars': COMMAND.length }}>
                    <b>$</b> <span>{COMMAND}</span>
                </p>
                <div className="sk-title-row">
                    <h2 id="toolkit-title" className="sk-title">
                        <SplitWords text={t('soc.toolkit.title')} />
                    </h2>
                    <p className="sk-up">
                        <span className="pulse" aria-hidden="true" />
                        {t('soc.toolkit.status', { up: total, total })}
                    </p>
                </div>
            </FadeIn>

            <div
                className="sk-room"
                ref={roomRef}
                data-auto={auto}
                data-inview={inView}
                style={{ '--hue': HUES[active] }}
            >
                <div className="sk-board">
                    <div className="sk-board-head" aria-hidden="true">
                        <span>{t('soc.toolkit.unit')}</span>
                        <span>{t('soc.toolkit.state')}</span>
                    </div>
                    <div role="tablist" aria-orientation="vertical" aria-labelledby="toolkit-title" onKeyDown={onKeyDown}>
                        {skillCategories.map((item, i) => (
                            <button
                                key={item.id}
                                ref={(el) => {
                                    tabsRef.current[i] = el
                                }}
                                type="button"
                                role="tab"
                                id={`sk-tab-${item.id}`}
                                aria-selected={i === active}
                                aria-controls="sk-panel"
                                tabIndex={i === active ? 0 : -1}
                                className="sk-service"
                                style={{ '--hue': HUES[i] }}
                                onClick={() => choose(i)}
                            >
                                <span className="sk-dot" aria-hidden="true" />
                                <span className="sk-unit">
                                    <span className="sr-only">{t(`arsenal.categories.${item.id}.title`)} · </span>
                                    <span aria-hidden="true">{unitName(item.id)}</span>
                                </span>
                                <span className="sk-state">● {t('soc.toolkit.running')}</span>
                                <span className="sk-desc">
                                    <span>{t(`arsenal.categories.${item.id}.description`)}</span>
                                </span>
                                <span
                                    className="sk-timer"
                                    aria-hidden="true"
                                    onAnimationEnd={() => {
                                        if (auto) setActive((current) => (current + 1) % total)
                                    }}
                                />
                            </button>
                        ))}
                    </div>
                </div>

                <div className="sk-view">
                    <ServiceSpace active={active} hues={HUES} hovered={hovered} onPick={(i) => choose(i)} unitName={unitName} />
                    <div id="sk-panel" role="tabpanel" aria-labelledby={`sk-tab-${category.id}`}>
                        <div className="sk-panel-head">
                            <h3>{t(`arsenal.categories.${category.id}.title`)}</h3>
                            <span>{t('soc.toolkit.count', { count: category.items.length })}</span>
                        </div>
                        <ul className="sk-tools" key={category.id}>
                            {category.items.map(({ id, name, nameKey, icon: Icon }, i) => (
                                <li
                                    key={id}
                                    className="sk-tool"
                                    style={{ '--i': i }}
                                    onPointerEnter={() => setHovered(firstTool + i)}
                                    onPointerLeave={() => setHovered(null)}
                                >
                                    <span className="sk-tool-icon" aria-hidden="true">
                                        <Icon size={16} />
                                    </span>
                                    {name ?? t(nameKey)}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </section>
    )
}
