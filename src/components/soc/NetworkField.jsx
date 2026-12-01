import { useEffect, useRef } from 'react'

import { pointer, usePointerTracking } from '@/components/intro/pointer'
import { useColorTheme } from '@/hooks/useColorTheme'
import { usePrefersReducedMotion } from '@/hooks/useMotion'

/*
 * The page background: a live network behind everything.
 *
 *   - Nodes sit at different depths. Scrolling moves the near ones faster
 *     than the far ones (parallax), and the network wraps around, so it
 *     never runs out. The cursor tilts it a little.
 *   - A node "pings" often: a ring expands. Now and then it is an alert
 *     (red), followed a moment later by "resolved" (green) on the same node.
 *   - Packets travel along the links with a light trail; when one arrives,
 *     the node it reached sometimes answers with a ping.
 *   - It is brightest behind the hero and calmer once you scroll into the
 *     content, so text stays easy to read.
 *
 * Plain 2D canvas, seeded layout (the same network on every visit). Paused
 * when the tab is hidden; one still frame with reduced motion.
 */

const PALETTES = {
    dark: {
        link: [34, 184, 207, 0.17],
        node: [131, 146, 171, 0.7],
        info: [34, 184, 207],
        alert: [239, 91, 91],
        ok: [47, 191, 113],
    },
    light: {
        link: [10, 124, 142, 0.2],
        node: [71, 83, 107, 0.5],
        info: [10, 124, 142],
        alert: [197, 48, 48],
        ok: [21, 128, 61],
    },
}
const rgba = ([r, g, b], alpha) => `rgba(${r}, ${g}, ${b}, ${alpha})`

const PING_EVERY = 0.75 // s, on average
const PING_LIFE = 2.1 // s
const PING_RADIUS = 38 // px
const PACKET_EVERY = 0.22 // s
const MAX_PACKETS = 14
const TRAIL = 0.22 // fraction of the link behind a packet
const PARALLAX = 22 // px of cursor tilt at the nearest layer
const SCROLL_DEPTH = 0.35 // how far the nearest layer moves per px scrolled
const MAX_LINK = 0.3 // links longer than this × the larger side are not drawn
const CALM = 0.5 // opacity once the hero is scrolled past

function mulberry32(seed) {
    let a = seed
    return () => {
        a = (a + 0x6d2b79f5) | 0
        let t = Math.imul(a ^ (a >>> 15), 1 | a)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

function buildNetwork(width, height) {
    const random = mulberry32(20260)
    const area = width * height
    const count = Math.round(Math.min(90, Math.max(30, area / 17000)))
    const nodes = Array.from({ length: count }, () => ({
        x: random(),
        y: random(),
        depth: 0.25 + random() * 0.75,
        phase: random() * Math.PI * 2,
        host: random() < 0.15,
    }))
    const links = []
    const seen = new Set()
    nodes.forEach((node, i) => {
        nodes
            .map((other, j) => ({ j, d: Math.hypot((node.x - other.x) * width, (node.y - other.y) * height) }))
            .filter(({ j }) => j !== i)
            .sort((a, b) => a.d - b.d)
            .slice(0, node.host ? 4 : 2)
            .forEach(({ j }) => {
                const key = i < j ? `${i}-${j}` : `${j}-${i}`
                if (!seen.has(key)) {
                    seen.add(key)
                    links.push([i, j])
                }
            })
    })
    return { nodes, links, random }
}

export function NetworkField() {
    const rootRef = useRef(null)
    const canvasRef = useRef(null)
    const reduced = usePrefersReducedMotion()
    const [theme] = useColorTheme()
    usePointerTracking(!reduced)

    useEffect(() => {
        const root = rootRef.current
        const canvas = canvasRef.current
        const ctx = canvas?.getContext('2d')
        if (!ctx || !root) return undefined
        const C = PALETTES[theme]
        const linkColor = rgba(C.link, C.link[3])
        const nodeColor = rgba(C.node, C.node[3])

        let width = 0
        let height = 0
        let net = null
        let frame = 0
        let running = false
        let last = 0
        let clock = 0
        let nextPing = 0.3
        let nextPacket = 0
        let px = 0
        let py = 0
        let scroll = window.scrollY
        const pings = []
        const packets = []

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2)
            width = window.innerWidth
            height = window.innerHeight
            canvas.width = Math.round(width * dpr)
            canvas.height = Math.round(height * dpr)
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            net = buildNetwork(width, height)
            // The new network can have fewer nodes: drop pings and packets
            // that point at the old one.
            pings.length = 0
            packets.length = 0
        }

        // Screen position of a node: drift + cursor tilt + scroll parallax,
        // wrapped vertically so the network is endless.
        const position = (node) => {
            const span = height + 80
            let y = node.y * span + Math.cos(clock * 0.2 + node.phase) * 9 - py * PARALLAX * node.depth
            y -= scroll * SCROLL_DEPTH * node.depth
            y = (((y % span) + span) % span) - 40
            return {
                x: node.x * width + Math.sin(clock * 0.18 + node.phase) * 9 + px * PARALLAX * node.depth,
                y,
            }
        }

        const spawnPing = (index, color = 'info', delay = 0) =>
            pings.push({ index, born: clock + delay, color })

        const draw = () => {
            const { nodes, links } = net
            const points = nodes.map(position)
            const maxLink = Math.max(width, height) * MAX_LINK
            const near = (a, b) => Math.abs(a.y - b.y) < maxLink && Math.abs(a.x - b.x) < maxLink
            ctx.clearRect(0, 0, width, height)

            ctx.lineWidth = 1
            ctx.strokeStyle = linkColor
            ctx.beginPath()
            links.forEach(([a, b]) => {
                if (!near(points[a], points[b])) return
                ctx.moveTo(points[a].x, points[a].y)
                ctx.lineTo(points[b].x, points[b].y)
            })
            ctx.stroke()

            // Packets, with a fading trail along their link.
            packets.forEach((packet) => {
                const a = points[packet.from]
                const b = points[packet.to]
                if (!near(a, b)) return
                const t0 = Math.max(0, packet.t - TRAIL)
                const hx = a.x + (b.x - a.x) * packet.t
                const hy = a.y + (b.y - a.y) * packet.t
                const tx = a.x + (b.x - a.x) * t0
                const ty = a.y + (b.y - a.y) * t0
                const trail = ctx.createLinearGradient(tx, ty, hx, hy)
                trail.addColorStop(0, rgba(C.info, 0))
                trail.addColorStop(1, rgba(C.info, 0.85))
                ctx.strokeStyle = trail
                ctx.lineWidth = 1.6
                ctx.beginPath()
                ctx.moveTo(tx, ty)
                ctx.lineTo(hx, hy)
                ctx.stroke()
                const glow = ctx.createRadialGradient(hx, hy, 0, hx, hy, 9)
                glow.addColorStop(0, rgba(C.info, 1))
                glow.addColorStop(1, rgba(C.info, 0))
                ctx.fillStyle = glow
                ctx.beginPath()
                ctx.arc(hx, hy, 9, 0, Math.PI * 2)
                ctx.fill()
            })

            nodes.forEach((node, i) => {
                const { x, y } = points[i]
                const r = node.host ? 2.6 : 1.3 + node.depth * 0.9
                ctx.fillStyle = node.host ? rgba(C.info, 0.95) : nodeColor
                ctx.beginPath()
                ctx.arc(x, y, r, 0, Math.PI * 2)
                ctx.fill()
                if (node.host) {
                    // Hosts breathe slowly.
                    const breath = 6 + Math.sin(clock * 1.6 + node.phase) * 1.5
                    ctx.strokeStyle = rgba(C.info, 0.35)
                    ctx.lineWidth = 1
                    ctx.beginPath()
                    ctx.arc(x, y, breath, 0, Math.PI * 2)
                    ctx.stroke()
                }
            })

            pings.forEach((ping) => {
                const age = (clock - ping.born) / PING_LIFE
                if (age < 0 || age > 1) return
                const { x, y } = points[ping.index]
                const color = C[ping.color]
                const ease = 1 - (1 - age) ** 2
                const strong = ping.color === 'info' ? 0.75 : 1
                // Two rings, the second a beat behind: a sonar ping.
                ;[0, 0.22].forEach((lag) => {
                    const e = Math.max(0, ease - lag)
                    if (!e) return
                    ctx.strokeStyle = rgba(color, (1 - age) * strong * (lag ? 0.5 : 1))
                    ctx.lineWidth = ping.color === 'info' ? 1.3 : 1.8
                    ctx.beginPath()
                    ctx.arc(x, y, 3 + e * PING_RADIUS * (ping.color === 'info' ? 1 : 1.35), 0, Math.PI * 2)
                    ctx.stroke()
                })
                const core = ctx.createRadialGradient(x, y, 0, x, y, 12)
                core.addColorStop(0, rgba(color, (1 - age) * 0.9))
                core.addColorStop(1, rgba(color, 0))
                ctx.fillStyle = core
                ctx.beginPath()
                ctx.arc(x, y, 12, 0, Math.PI * 2)
                ctx.fill()
            })
        }

        const step = (time) => {
            frame = requestAnimationFrame(step)
            const dt = Math.min(0.05, last ? (time - last) / 1000 : 0)
            last = time
            clock += dt

            const tx = pointer.active ? pointer.x : 0
            const ty = pointer.active ? pointer.y : 0
            px += (tx - px) * Math.min(1, dt * 3)
            py += (ty - py) * Math.min(1, dt * 3)
            // Smooth the scroll so the parallax glides.
            scroll += (window.scrollY - scroll) * Math.min(1, dt * 8)
            const fade = Math.min(1, window.scrollY / (height * 0.9))
            root.style.opacity = String(1 - fade * (1 - CALM))

            const { random, nodes, links } = net
            if (clock >= nextPing) {
                const index = Math.floor(random() * nodes.length)
                if (random() < 0.15) {
                    spawnPing(index, 'alert')
                    spawnPing(index, 'ok', 1.7)
                } else {
                    spawnPing(index)
                }
                nextPing = clock + PING_EVERY * (0.5 + random())
            }
            if (clock >= nextPacket && packets.length < MAX_PACKETS && links.length) {
                const [a, b] = links[Math.floor(random() * links.length)]
                const forward = random() < 0.5
                packets.push({ from: forward ? a : b, to: forward ? b : a, t: 0, speed: 0.45 + random() * 0.5 })
                nextPacket = clock + PACKET_EVERY
            }
            for (let i = packets.length - 1; i >= 0; i -= 1) {
                packets[i].t += dt * packets[i].speed
                if (packets[i].t >= 1) {
                    if (random() < 0.35) spawnPing(packets[i].to)
                    packets.splice(i, 1)
                }
            }
            for (let i = pings.length - 1; i >= 0; i -= 1) {
                if (clock - pings[i].born > PING_LIFE) pings.splice(i, 1)
            }
            draw()
        }

        const start = () => {
            if (running || reduced || document.hidden) return
            running = true
            last = 0
            frame = requestAnimationFrame(step)
        }
        const stop = () => {
            running = false
            cancelAnimationFrame(frame)
        }

        resize()
        if (reduced) {
            clock = 1
            spawnPing(3, 'info', -0.45)
            spawnPing(17, 'ok', -0.7)
            root.style.opacity = '0.8'
            draw()
        }

        const onResize = () => {
            resize()
            if (!running) draw()
        }
        window.addEventListener('resize', onResize)
        const onVisibility = () => (document.hidden ? stop() : start())
        document.addEventListener('visibilitychange', onVisibility)
        start()

        return () => {
            stop()
            window.removeEventListener('resize', onResize)
            document.removeEventListener('visibilitychange', onVisibility)
        }
    }, [reduced, theme])

    return (
        <div ref={rootRef} className="field" aria-hidden="true">
            <canvas ref={canvasRef} />
        </div>
    )
}
