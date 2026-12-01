import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { sirenDevices } from '@/data/siren'

/*
 * A small illustration of SIREN's idea: a supervision hub polling devices,
 * with packets travelling along the links and one device shown as down.
 * It is labelled as a concept, not SIREN's real interface or inventory.
 */

const W = 560
const H = 300
const HUB = { x: W / 2, y: H / 2 }
const DOWN = 'accessPoint'

const at = ({ x, y }) => ({ x: 40 + (x / 100) * (W - 80), y: 30 + (y / 100) * (H - 70) })

export function SirenTopology({ caption }) {
    const { t } = useTranslation()
    const packetsRef = useRef([])

    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
        let frame = 0
        const step = (time) => {
            packetsRef.current.forEach((dot, index) => {
                if (!dot) return
                const device = at(sirenDevices[index])
                const down = sirenDevices[index].id === DOWN
                // Polls go out and come back; the down device never answers.
                const cycle = ((time / 1800 + index * 0.21) % 1)
                const p = down ? Math.min(cycle * 2, 1) : cycle < 0.5 ? cycle * 2 : 2 - cycle * 2
                dot.setAttribute('cx', HUB.x + (device.x - HUB.x) * p)
                dot.setAttribute('cy', HUB.y + (device.y - HUB.y) * p)
                dot.style.opacity = down && cycle > 0.5 ? '0' : '1'
            })
            frame = requestAnimationFrame(step)
        }
        frame = requestAnimationFrame(step)
        return () => cancelAnimationFrame(frame)
    }, [])

    return (
        <figure className="topo" style={{ margin: '0 0 22px' }}>
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={caption}>
                {sirenDevices.map((device) => {
                    const p = at(device)
                    return (
                        <line
                            key={device.id}
                            x1={HUB.x}
                            y1={HUB.y}
                            x2={p.x}
                            y2={p.y}
                            className={`topo-link${device.id === DOWN ? ' topo-down' : ''}`}
                            strokeDasharray={device.id === DOWN ? '4 4' : undefined}
                        />
                    )
                })}
                {sirenDevices.map((device, index) => (
                    <circle
                        key={device.id}
                        ref={(node) => {
                            packetsRef.current[index] = node
                        }}
                        r="3"
                        className="topo-packet"
                        cx={HUB.x}
                        cy={HUB.y}
                    />
                ))}
                {sirenDevices.map((device) => {
                    const p = at(device)
                    const Icon = device.icon
                    const down = device.id === DOWN
                    return (
                        <g key={device.id}>
                            <circle cx={p.x} cy={p.y} r="17" className={`topo-node${down ? ' topo-down' : ''}`} />
                            <Icon
                                x={p.x - 7}
                                y={p.y - 7}
                                width="14"
                                height="14"
                                color={down ? 'var(--color-alert)' : 'var(--color-primary)'}
                                aria-hidden="true"
                            />
                            <text x={p.x} y={p.y + 31} textAnchor="middle" className="topo-label">
                                {t(`projects.siren.topology.devices.${device.id}`)}
                                {down ? ' · DOWN' : ''}
                            </text>
                        </g>
                    )
                })}
                <circle cx={HUB.x} cy={HUB.y} r="24" className="topo-hub" />
                <text x={HUB.x} y={HUB.y + 4} textAnchor="middle" className="topo-label" style={{ fill: 'var(--color-ok)', fontWeight: 600 }}>
                    SIREN
                </text>
            </svg>
            <figcaption>{caption}</figcaption>
        </figure>
    )
}
