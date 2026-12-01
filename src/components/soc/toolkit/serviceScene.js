import {
    AdditiveBlending,
    BufferAttribute,
    BufferGeometry,
    Color,
    ColorManagement,
    EdgesGeometry,
    IcosahedronGeometry,
    LineBasicMaterial,
    LineSegments,
    NormalBlending,
    PerspectiveCamera,
    Points,
    Scene,
    ShaderMaterial,
    Vector3,
    WebGLRenderer,
} from 'three'

/*
 * The toolkit's service constellation. Each service (skill group) is a
 * glowing core inside a turning wireframe crystal, ringed around a central
 * SOC core; its tools orbit it as satellites, tied to it by beams; data
 * packets stream between the cores. The camera flies to whichever service
 * is selected.
 *
 * createServiceScene(canvas, { theme, groups, onFrame }) →
 *   { select(i), highlight(toolIndex | -1), pick(x, y) → i | -1, start, stop, dispose }
 *   groups   [{ hue, count }] in order; tools are numbered across groups
 *   onFrame(tools, hubs)  screen positions each frame: [{ x, y, z, visible }]
 */

ColorManagement.enabled = false

const POINT_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute float aBoost;
  uniform float uPixel;
  varying float vBoost;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vBoost = aBoost;
    gl_PointSize = aSize * (1.0 + aBoost * 1.2) * uPixel * (9.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`
const POINT_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uCore;
  uniform float uOpacity;
  varying float vBoost;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float halo = smoothstep(0.5, 0.0, d);
    float core = smoothstep(0.17, 0.0, d);
    float a = (halo * halo * 0.6 + core) * uOpacity * (1.0 + vBoost * 0.6);
    if (a < 0.01) discard;
    vec3 c = mix(uColor, uCore, core * 0.75);
    gl_FragColor = vec4(c * min(a, 1.0), min(a, 1.0));
  }
`

const PALETTES = {
    dark: { core: '#ffffff', centre: '#e6f9ff', dust: '#4f9fc4', packet: '#bff4ff', additive: true, dim: 1 },
    light: { core: '#0f1729', centre: '#0a7c8e', dust: '#7a93ad', packet: '#0a7c8e', additive: false, dim: 0.85 },
}

function mulberry32(seed) {
    let a = seed
    return () => {
        a = (a + 0x6d2b79f5) | 0
        let t = Math.imul(a ^ (a >>> 15), 1 | a)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

export function createServiceScene(canvas, { theme = 'dark', groups, onFrame }) {
    const palette = PALETTES[theme] ?? PALETTES.dark
    const random = mulberry32(4242)
    const blending = palette.additive ? AdditiveBlending : NormalBlending
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true })
    renderer.setPixelRatio(dpr)
    renderer.setClearColor(0x000000, 0)
    const scene = new Scene()
    const camera = new PerspectiveCamera(42, 1, 0.1, 100)
    camera.position.set(0, 6, 16)

    const disposables = []
    const keep = (item) => {
        disposables.push(item)
        return item
    }
    const pointsMaterial = (color, opacity = 1) =>
        keep(
            new ShaderMaterial({
                vertexShader: POINT_VERTEX,
                fragmentShader: POINT_FRAGMENT,
                uniforms: {
                    uPixel: { value: dpr },
                    uColor: { value: new Color(color) },
                    uCore: { value: new Color(palette.core) },
                    uOpacity: { value: opacity },
                },
                transparent: true,
                premultipliedAlpha: true,
                depthWrite: false,
                blending,
            }),
        )
    const lineMaterial = (color, opacity) =>
        keep(new LineBasicMaterial({ color: new Color(color), transparent: true, opacity, depthWrite: false, blending }))
    const pointCloud = (count, size, color, opacity) => {
        const geometry = keep(new BufferGeometry())
        geometry.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3))
        geometry.setAttribute('aSize', new BufferAttribute(new Float32Array(count).fill(size), 1))
        geometry.setAttribute('aBoost', new BufferAttribute(new Float32Array(count), 1))
        const points = new Points(geometry, pointsMaterial(color, opacity))
        points.frustumCulled = false
        scene.add(points)
        return points
    }

    /* ---------- Layout ---------- */

    const centre = new Vector3(0, 0, 0)
    const hubs = groups.map((_, i) => {
        const a = (i / groups.length) * Math.PI * 2 - Math.PI / 2
        return new Vector3(Math.cos(a) * 4.6, i % 2 ? 0.8 : -0.6, Math.sin(a) * 4.6)
    })

    // Dust: a faint field the camera flies through.
    const dust = pointCloud(2600, 0.5, palette.dust, 0.35 * palette.dim)
    const dustPositions = dust.geometry.attributes.position.array
    for (let i = 0; i < 2600; i += 1) {
        const r = 3 + random() * 11
        const a = random() * Math.PI * 2
        dustPositions.set([Math.cos(a) * r, (random() - 0.5) * 9, Math.sin(a) * r], i * 3)
        dust.geometry.attributes.aSize.array[i] = 0.3 + random() * 0.7
    }

    // The SOC core in the middle, and the beams from it to every service.
    const centrePoint = pointCloud(1, 20, palette.centre, 1)
    const centreCrystal = new LineSegments(keep(new EdgesGeometry(keep(new IcosahedronGeometry(0.75, 1)))), lineMaterial(palette.centre, 0.35))
    scene.add(centreCrystal)
    const trunkGeometry = keep(new BufferGeometry())
    trunkGeometry.setAttribute('position', new BufferAttribute(new Float32Array(hubs.flatMap((h) => [0, 0, 0, h.x, h.y, h.z])), 3))
    const trunks = new LineSegments(trunkGeometry, lineMaterial(palette.centre, 0.12))
    scene.add(trunks)
    // The ring between neighbouring services.
    const ringGeometry = keep(new BufferGeometry())
    ringGeometry.setAttribute(
        'position',
        new BufferAttribute(new Float32Array(hubs.flatMap((h, i) => { const n = hubs[(i + 1) % hubs.length]; return [h.x, h.y, h.z, n.x, n.y, n.z] })), 3),
    )
    const ring = new LineSegments(ringGeometry, lineMaterial(palette.centre, 0.08))
    scene.add(ring)

    // Each service: core, crystal, satellites (its tools), beams to them.
    let toolCounter = 0
    const services = groups.map(({ hue, count }, i) => {
        const hub = hubs[i]
        const core = pointCloud(1, 15, hue, 1)
        core.geometry.attributes.position.array.set([hub.x, hub.y, hub.z])
        const crystal = new LineSegments(keep(new EdgesGeometry(keep(new IcosahedronGeometry(0.42, 0)))), lineMaterial(hue, 0.5))
        crystal.position.copy(hub)
        scene.add(crystal)
        const tools = pointCloud(count, 5.5, hue, 1)
        const beamGeometry = keep(new BufferGeometry())
        beamGeometry.setAttribute('position', new BufferAttribute(new Float32Array(count * 6), 3))
        const beams = new LineSegments(beamGeometry, lineMaterial(hue, 0.35))
        scene.add(beams)
        const orbits = Array.from({ length: count }, (_, j) => {
            // A tilted orbit for each tool.
            const normal = new Vector3(random() - 0.5, 1.2 + random(), random() - 0.5).normalize()
            const u = new Vector3(1, 0, 0).cross(normal).normalize()
            const v = normal.clone().cross(u).normalize()
            return { u, v, radius: 1.15 + (j % 2) * 0.4 + random() * 0.15, phase: (j / count) * Math.PI * 2, speed: 0.28 + random() * 0.18 }
        })
        const first = toolCounter
        toolCounter += count
        return { hub, core, crystal, tools, beams, orbits, first, dim: 0.5 }
    })
    const toolCount = toolCounter

    // Packets: little lights running along the trunks and the ring.
    const PER_LINK = 3
    const links = [...hubs.map((h) => [centre, h]), ...hubs.map((h, i) => [h, hubs[(i + 1) % hubs.length]])]
    const packets = pointCloud(links.length * PER_LINK, 4.5, palette.packet, 0.9)

    /* ---------- State ---------- */

    let active = 0
    let highlighted = -1
    const look = new Vector3(0, 0, 0)
    const wantPosition = new Vector3()
    const wantLook = new Vector3()
    const temp = new Vector3()
    const toolScreen = Array.from({ length: toolCount }, () => ({ x: 0, y: 0, z: 0, visible: false }))
    const hubScreen = hubs.map(() => ({ x: 0, y: 0, z: 0, visible: false }))
    const toolWorld = Array.from({ length: toolCount }, () => new Vector3())
    let width = 1
    let height = 1
    const pointer = { x: 0, y: 0 }

    const resize = () => {
        width = canvas.clientWidth || 1
        height = canvas.clientHeight || 1
        renderer.setSize(width, height, false)
        camera.aspect = width / height
        camera.updateProjectionMatrix()
    }
    resize()
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    const onPointer = (event) => {
        const rect = canvas.getBoundingClientRect()
        pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
        pointer.y = ((event.clientY - rect.top) / rect.height) * 2 - 1
    }
    canvas.addEventListener('pointermove', onPointer)

    const project = (world, out) => {
        temp.copy(world).project(camera)
        out.x = (temp.x * 0.5 + 0.5) * width
        out.y = (-temp.y * 0.5 + 0.5) * height
        out.z = temp.z
        out.visible = temp.z < 1 && temp.x > -1.1 && temp.x < 1.1 && temp.y > -1.1 && temp.y < 1.1
    }

    let frame = 0
    let last = 0
    let time = 0
    let running = false

    function tick(now) {
        frame = requestAnimationFrame(tick)
        const dt = Math.min(0.05, last ? (now - last) / 1000 : 0)
        last = now
        time += dt

        services.forEach((service, i) => {
            const target = i === active ? 1 : 0.22
            service.dim += (target - service.dim) * Math.min(1, dt * 3)
            const d = service.dim
            service.core.material.uniforms.uOpacity.value = (0.45 + d * 0.55) * (0.85 + Math.sin(time * 3 + i) * 0.15)
            service.tools.material.uniforms.uOpacity.value = 0.2 + d * 0.8
            service.beams.material.opacity = (0.06 + d * 0.38) * palette.dim
            service.crystal.material.opacity = (0.15 + d * 0.55) * palette.dim
            service.crystal.rotation.set(time * 0.3 + i, time * 0.45 + i * 2, 0)
            service.crystal.scale.setScalar(1 + d * 0.2 + Math.sin(time * 2 + i) * 0.04)

            const positions = service.tools.geometry.attributes.position.array
            const boosts = service.tools.geometry.attributes.aBoost.array
            const beam = service.beams.geometry.attributes.position.array
            service.orbits.forEach((orbit, j) => {
                const angle = orbit.phase + time * orbit.speed
                const world = toolWorld[service.first + j]
                world
                    .copy(service.hub)
                    .addScaledVector(orbit.u, Math.cos(angle) * orbit.radius)
                    .addScaledVector(orbit.v, Math.sin(angle) * orbit.radius)
                positions.set([world.x, world.y, world.z], j * 3)
                beam.set([service.hub.x, service.hub.y, service.hub.z, world.x, world.y, world.z], j * 6)
                const boost = service.first + j === highlighted ? 1 : 0
                boosts[j] += (boost - boosts[j]) * Math.min(1, dt * 8)
            })
            service.tools.geometry.attributes.position.needsUpdate = true
            service.tools.geometry.attributes.aBoost.needsUpdate = true
            service.beams.geometry.attributes.position.needsUpdate = true
        })

        centreCrystal.rotation.set(time * 0.2, time * 0.25, 0)
        centrePoint.material.uniforms.uOpacity.value = 0.8 + Math.sin(time * 2.2) * 0.2

        const packetPositions = packets.geometry.attributes.position.array
        links.forEach(([from, to], l) => {
            for (let k = 0; k < PER_LINK; k += 1) {
                const f = (time * (0.22 + (l % 3) * 0.05) + k / PER_LINK + l * 0.13) % 1
                temp.copy(from).lerp(to, f)
                packetPositions.set([temp.x, temp.y, temp.z], (l * PER_LINK + k) * 3)
            }
        })
        packets.geometry.attributes.position.needsUpdate = true

        // Camera: fly to the selected service, a little to its side and above.
        const hub = hubs[active]
        const out = temp.set(hub.x, 0, hub.z).normalize()
        const side = new Vector3(-out.z, 0, out.x)
        wantPosition
            .copy(hub)
            .addScaledVector(out, 4.8)
            .addScaledVector(side, 1.6)
            .add(new Vector3(pointer.x * 0.6, 1.9 - pointer.y * 0.4, 0))
        wantPosition.x += Math.sin(time * 0.3) * 0.25
        wantPosition.y += Math.cos(time * 0.27) * 0.15
        wantLook.copy(hub).addScaledVector(side, 0.35)
        const ease = 1 - Math.exp(-dt * 1.7)
        // Rise over the constellation while travelling far.
        const distance = camera.position.distanceTo(wantPosition)
        camera.position.lerp(wantPosition, ease)
        camera.position.y += Math.min(0.08, distance * 0.012)
        look.lerp(wantLook, ease * 1.3)
        camera.lookAt(look)

        renderer.render(scene, camera)

        if (onFrame) {
            toolWorld.forEach((world, i) => project(world, toolScreen[i]))
            hubs.forEach((world, i) => project(world, hubScreen[i]))
            onFrame(toolScreen, hubScreen)
        }
    }

    const start = () => {
        if (running || document.hidden) return
        running = true
        last = 0
        frame = requestAnimationFrame(tick)
    }
    const stop = () => {
        running = false
        cancelAnimationFrame(frame)
    }
    const onVisibility = () => (document.hidden ? stop() : start())
    document.addEventListener('visibilitychange', onVisibility)

    return {
        select(index) {
            active = index
        },
        highlight(index) {
            highlighted = index
        },
        /** The service whose core is nearest to (x, y) on the canvas, within reach. */
        pick(x, y) {
            let best = -1
            let bestDistance = 70
            hubScreen.forEach((hub, i) => {
                const d = Math.hypot(hub.x - x, hub.y - y)
                if (hub.visible && d < bestDistance) {
                    best = i
                    bestDistance = d
                }
            })
            return best
        },
        start,
        stop,
        dispose() {
            stop()
            resizeObserver.disconnect()
            canvas.removeEventListener('pointermove', onPointer)
            document.removeEventListener('visibilitychange', onVisibility)
            disposables.forEach((item) => item.dispose())
            renderer.dispose()
        },
    }
}
