import {
    AdditiveBlending,
    BackSide,
    BufferAttribute,
    BufferGeometry,
    Color,
    ColorManagement,
    DoubleSide,
    Group,
    Mesh,
    NormalBlending,
    PerspectiveCamera,
    PlaneGeometry,
    Points,
    Scene,
    ShaderMaterial,
    SphereGeometry,
    Vector3,
    WebGLRenderer,
} from 'three'

import { LAND, LAND_H, LAND_W } from './landMask'

/*
 * The contact globe: dotted continents, an atmosphere, and signals arcing in
 * from around the world to Nador, where a beacon pulses. Drag to turn it;
 * send() fires signals back out from Nador to every city.
 *
 * createGlobeScene(canvas, { theme, onPin }) → { send, dispose }
 *   onPin(x, y, visible)  where Nador is on the canvas, in CSS pixels, each frame
 */

ColorManagement.enabled = false

const HOME = { lat: 35.17, lon: -2.93 } // Nador
const CITIES = [
    [48.86, 2.35], // Paris
    [40.71, -74.0], // New York
    [35.68, 139.69], // Tokyo
    [-23.55, -46.63], // São Paulo
    [6.52, 3.38], // Lagos
    [25.2, 55.27], // Dubai
    [1.35, 103.82], // Singapore
    [55.75, 37.62], // Moscow
    [43.65, -79.38], // Toronto
    [-26.2, 28.04], // Johannesburg
    [19.08, 72.88], // Mumbai
    [52.52, 13.4], // Berlin
    [40.42, -3.7], // Madrid
    [51.51, -0.13], // London
    [45.5, -73.57], // Montréal
    [24.71, 46.68], // Riyadh
]

const PALETTES = {
    dark: {
        land: '#5fd4e6', body: '#08111f', bodyAlpha: 0.92, atmosphere: '#22b8cf', atmosphereAlpha: 1,
        from: '#8b7cf6', to: '#22b8cf', home: '#2fbf71', additive: true,
    },
    light: {
        land: '#0a7c8e', body: '#e3ebf3', bodyAlpha: 0.9, atmosphere: '#0a7c8e', atmosphereAlpha: 0.55,
        from: '#5b48c4', to: '#0a7c8e', home: '#15803d', additive: false,
    },
}

const RAD = Math.PI / 180

function toVector(lat, lon, r = 1) {
    const p = lat * RAD
    const l = lon * RAD
    return new Vector3(Math.cos(p) * Math.sin(l) * r, Math.sin(p) * r, Math.cos(p) * Math.cos(l) * r)
}

const landBits = Uint8Array.from(atob(LAND), (c) => c.charCodeAt(0))
function isLand(lat, lon) {
    const x = Math.min(LAND_W - 1, Math.floor(((lon + 180) / 360) * LAND_W))
    const y = Math.min(LAND_H - 1, Math.floor(((90 - lat) / 180) * LAND_H))
    const i = y * LAND_W + x
    return ((landBits[i >> 3] >> (i & 7)) & 1) === 1
}

/** Continents as dots: an even spread of points on the sphere, land only. */
function landDots(samples) {
    const out = []
    const golden = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < samples; i += 1) {
        const y = 1 - ((i + 0.5) / samples) * 2
        const lat = Math.asin(y) / RAD
        const lon = ((((i * golden) / RAD) % 360) + 360) % 360 - 180
        if (isLand(lat, lon)) out.push(toVector(lat, lon, 1.004), Math.random())
    }
    return out
}

/** Points along a lifted great-circle arc from a to b. */
function arcPoints(a, b, steps) {
    const angle = a.angleTo(b)
    const lift = 0.08 + (angle / Math.PI) * 0.42
    const points = []
    for (let s = 0; s <= steps; s += 1) {
        const t = s / steps
        // Slerp on the unit sphere, then lift.
        const sin = Math.sin(angle)
        const p = a.clone().multiplyScalar(Math.sin((1 - t) * angle) / sin).add(b.clone().multiplyScalar(Math.sin(t * angle) / sin))
        points.push(p.multiplyScalar(1 + Math.sin(Math.PI * t) * lift), t)
    }
    return points
}

/* ---------- Shaders ---------- */

const DOT_VERTEX = /* glsl */ `
  attribute float aSeed;
  uniform float uPixel;
  uniform float uTime;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    // Facing the viewer: brighter. Near the rim: dimmer.
    vec3 n = normalize(normalMatrix * position);
    float facing = clamp(n.z, 0.0, 1.0);
    float twinkle = 0.75 + 0.25 * sin(uTime * 1.6 + aSeed * 40.0);
    vAlpha = (0.25 + 0.75 * facing) * twinkle;
    gl_PointSize = (1.6 + aSeed * 0.9) * uPixel * (3.4 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`
const DOT_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.15, d) * vAlpha * uOpacity;
    if (a < 0.01) discard;
    gl_FragColor = vec4(uColor * a, a);
  }
`

const BODY_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const BODY_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uRim;
  uniform float uAlpha;
  varying vec3 vNormal;
  void main() {
    float rim = pow(1.0 - clamp(vNormal.z, 0.0, 1.0), 3.0);
    vec3 c = mix(uColor, uRim, rim * 0.55);
    gl_FragColor = vec4(c * uAlpha, uAlpha);
  }
`
const ATMOSPHERE_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uAlpha;
  varying vec3 vNormal;
  void main() {
    // Seen from inside, the rim of the big sphere faces sideways (z → 0) and
    // the part just outside the planet's edge faces away (z ≈ -0.5): glow
    // hugs the planet and fades out into space.
    float i = pow(clamp(-vNormal.z * 1.9, 0.0, 1.0), 2.2) * uAlpha;
    gl_FragColor = vec4(uColor * i, i);
  }
`

const ARC_VERTEX = /* glsl */ `
  attribute float aT;
  attribute vec2 aArc; // speed, phase
  uniform float uTime;
  uniform float uPixel;
  uniform float uSend;
  varying float vAlpha;
  varying float vT;
  void main() {
    vT = aT;
    // A signal: a bright head with a fading tail, travelling city → Nador,
    // then a pause before the next one.
    float head = fract(uTime * aArc.x + aArc.y) * 1.7 - 0.2;
    float tail = smoothstep(head - 0.34, head, aT) * step(aT, head);
    // After a message is sent: one signal from Nador back out to every city.
    float out_ = 1.0 - uSend * 1.35;
    float back = uSend > 0.0 ? smoothstep(out_ + 0.3, out_, aT) * step(out_, aT) : 0.0;
    float glow = max(tail, back);
    vAlpha = 0.16 + glow * 1.3;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = (1.6 + glow * 4.6) * uPixel * (3.4 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`
const ARC_FRAGMENT = /* glsl */ `
  uniform vec3 uFrom;
  uniform vec3 uTo;
  uniform float uOpacity;
  varying float vAlpha;
  varying float vT;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.05, d) * vAlpha * uOpacity;
    if (a < 0.005) discard;
    vec3 c = mix(uFrom, uTo, vT);
    gl_FragColor = vec4(c * a, a);
  }
`

const RING_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const RING_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uSend;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float r = length(vUv - 0.5) * 2.0;
    float a = 0.0;
    // Three rings rippling out from the beacon.
    for (int i = 0; i < 3; i++) {
      float f = fract(uTime * 0.55 + float(i) / 3.0);
      a += smoothstep(0.06, 0.0, abs(r - f)) * (1.0 - f);
    }
    // A wide shockwave when a message goes out.
    float s = uSend * 1.0;
    a += uSend > 0.0 ? smoothstep(0.1, 0.0, abs(r - s)) * (1.0 - s) * 1.6 : 0.0;
    a += smoothstep(0.12, 0.0, r) * 1.2; // the core
    a *= uOpacity * step(r, 1.0);
    if (a < 0.005) discard;
    gl_FragColor = vec4(uColor * a, a);
  }
`

const BEAM_VERTEX = /* glsl */ `
  attribute float aT;
  uniform float uPixel;
  uniform float uTime;
  varying float vAlpha;
  void main() {
    vAlpha = (1.0 - aT) * (0.6 + 0.4 * sin(uTime * 6.0 - aT * 18.0));
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = (2.4 - aT * 1.4) * uPixel * (3.4 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`
const BEAM_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.1, d) * vAlpha * uOpacity;
    if (a < 0.01) discard;
    gl_FragColor = vec4(uColor * a, a);
  }
`

function geometryFrom(list, stride, names) {
    // list: [Vector3, ...extra numbers] repeated, `stride` entries per point
    const count = list.length / stride
    const geometry = new BufferGeometry()
    const position = new Float32Array(count * 3)
    const extras = names.map(([, size]) => new Float32Array(count * size))
    for (let i = 0; i < count; i += 1) {
        const v = list[i * stride]
        position.set([v.x, v.y, v.z], i * 3)
        let k = 1
        names.forEach(([, size], n) => {
            for (let j = 0; j < size; j += 1) extras[n][i * size + j] = list[i * stride + k + j]
            k += size
        })
    }
    geometry.setAttribute('position', new BufferAttribute(position, 3))
    names.forEach(([name, size], n) => geometry.setAttribute(name, new BufferAttribute(extras[n], size)))
    return geometry
}

/* ---------- Scene ---------- */

export function createGlobeScene(canvas, { theme = 'dark', onPin }) {
    const palette = PALETTES[theme] ?? PALETTES.dark
    const small = window.innerWidth < 760
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const blending = palette.additive ? AdditiveBlending : NormalBlending

    const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true })
    renderer.setPixelRatio(dpr)
    renderer.setClearColor(0x000000, 0)

    const scene = new Scene()
    const camera = new PerspectiveCamera(32, 1, 0.1, 50)
    camera.position.set(0, 0, 4.2)
    const globe = new Group()
    scene.add(globe)
    const disposables = []
    const track = (...items) => {
        disposables.push(...items)
        return items[0]
    }
    const premultiplied = (material) => {
        material.transparent = true
        material.premultipliedAlpha = true
        return material
    }

    // The planet's body hides the dots on the far side.
    const bodyMaterial = track(
        new ShaderMaterial({
            vertexShader: BODY_VERTEX,
            fragmentShader: BODY_FRAGMENT,
            uniforms: { uColor: { value: new Color(palette.body) }, uRim: { value: new Color(palette.atmosphere) }, uAlpha: { value: palette.bodyAlpha } },
        }),
    )
    premultiplied(bodyMaterial)
    const body = new Mesh(track(new SphereGeometry(1, 64, 48)), bodyMaterial)
    body.renderOrder = 0
    globe.add(body)

    // Atmosphere: a glow around the rim, on a bigger sphere seen from inside.
    const atmosphereMaterial = track(
        new ShaderMaterial({
            vertexShader: BODY_VERTEX,
            fragmentShader: ATMOSPHERE_FRAGMENT,
            uniforms: { uColor: { value: new Color(palette.atmosphere) }, uAlpha: { value: palette.atmosphereAlpha } },
            side: BackSide,
            depthWrite: false,
            blending,
        }),
    )
    premultiplied(atmosphereMaterial)
    const atmosphere = new Mesh(track(new SphereGeometry(1.16, 64, 48)), atmosphereMaterial)
    atmosphere.renderOrder = 1
    scene.add(atmosphere) // not in the globe: it never turns

    const shared = { uPixel: { value: dpr * (small ? 1.1 : 1) }, uTime: { value: 0 }, uSend: { value: 0 } }
    const pointsMaterial = (vertexShader, fragmentShader, uniforms) =>
        premultiplied(
            track(
                new ShaderMaterial({
                    vertexShader,
                    fragmentShader,
                    uniforms: { ...shared, uOpacity: { value: 1 }, ...uniforms },
                    depthWrite: false,
                    blending,
                }),
            ),
        )

    // Continents.
    const dots = new Points(
        track(geometryFrom(landDots(small ? 26000 : 52000), 2, [['aSeed', 1]])),
        pointsMaterial(DOT_VERTEX, DOT_FRAGMENT, { uColor: { value: new Color(palette.land) }, uOpacity: { value: palette.additive ? 0.85 : 0.9 } }),
    )
    dots.renderOrder = 2
    globe.add(dots)

    // Signals: an arc from each city to Nador.
    const home = toVector(HOME.lat, HOME.lon)
    const arcList = []
    CITIES.forEach(([lat, lon], i) => {
        const speed = 0.16 + ((i * 37) % 11) / 60
        const phase = (i * 0.61803) % 1
        arcPoints(toVector(lat, lon), home, 110).forEach((value, j) => {
            if (j % 2 === 0) arcList.push(value)
            else arcList.push(value, speed, phase)
        })
    })
    const arcs = new Points(
        track(geometryFrom(arcList, 4, [['aT', 1], ['aArc', 2]])),
        pointsMaterial(ARC_VERTEX, ARC_FRAGMENT, { uFrom: { value: new Color(palette.from) }, uTo: { value: new Color(palette.to) } }),
    )
    arcs.renderOrder = 3
    globe.add(arcs)

    // City markers.
    const cityList = CITIES.flatMap(([lat, lon]) => [toVector(lat, lon, 1.006), 0])
    const cities = new Points(
        track(geometryFrom(cityList, 2, [['aT', 1]])),
        pointsMaterial(BEAM_VERTEX, BEAM_FRAGMENT, { uColor: { value: new Color(palette.from) } }),
    )
    cities.renderOrder = 3
    globe.add(cities)

    // Nador: rippling rings on the surface and a beam rising from it.
    const ring = new Mesh(
        track(new PlaneGeometry(0.42, 0.42)),
        premultiplied(
            track(
                new ShaderMaterial({
                    vertexShader: RING_VERTEX,
                    fragmentShader: RING_FRAGMENT,
                    uniforms: { ...shared, uColor: { value: new Color(palette.home) }, uOpacity: { value: 1 } },
                    depthWrite: false,
                    side: DoubleSide,
                    blending,
                }),
            ),
        ),
    )
    ring.position.copy(home.clone().multiplyScalar(1.008))
    ring.lookAt(home.clone().multiplyScalar(2))
    ring.renderOrder = 4
    globe.add(ring)

    const beamList = []
    for (let i = 0; i < 70; i += 1) beamList.push(home.clone().multiplyScalar(1.01 + (i / 70) * 0.32), i / 70)
    const beam = new Points(
        track(geometryFrom(beamList, 2, [['aT', 1]])),
        pointsMaterial(BEAM_VERTEX, BEAM_FRAGMENT, { uColor: { value: new Color(palette.home) } }),
    )
    beam.renderOrder = 4
    globe.add(beam)

    /* ---------- Sizing, motion, input ---------- */

    // Resting pose: Nador a little left of centre, tilted toward the viewer.
    const restYaw = -HOME.lon * RAD - 0.35
    const restPitch = HOME.lat * RAD * 0.8
    let yaw = restYaw + 1.4 // swings in on first view
    let pitch = restPitch
    let dragYaw = 0
    let dragPitch = 0
    let velocity = 0
    let dragging = false
    let lastX = 0
    let lastY = 0
    let width = 1
    let height = 1

    const resize = () => {
        width = canvas.clientWidth || 1
        height = canvas.clientHeight || 1
        renderer.setSize(width, height, false)
        camera.aspect = width / height
        // Keep the whole globe in frame on narrow canvases.
        camera.position.z = camera.aspect < 1 ? 4.2 / camera.aspect : 4.2
        camera.updateProjectionMatrix()
    }
    resize()
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)

    const onDown = (event) => {
        dragging = true
        lastX = event.clientX
        lastY = event.clientY
        canvas.setPointerCapture(event.pointerId)
        canvas.dataset.dragging = 'true'
    }
    const onMove = (event) => {
        if (!dragging) return
        const dx = event.clientX - lastX
        const dy = event.clientY - lastY
        lastX = event.clientX
        lastY = event.clientY
        velocity = dx * 0.006
        dragYaw += velocity
        dragPitch = Math.max(-0.8, Math.min(0.8, dragPitch + dy * 0.004))
    }
    const onUp = () => {
        dragging = false
        canvas.dataset.dragging = 'false'
    }
    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointercancel', onUp)

    let sendStart = -1
    let frame = 0
    let last = 0
    let time = 0
    let running = false
    const projected = new Vector3()

    function tick(now) {
        frame = requestAnimationFrame(tick)
        const dt = Math.min(0.05, last ? (now - last) / 1000 : 0)
        last = now
        time += dt
        shared.uTime.value = time

        if (!dragging) {
            // Coast after a throw, then ease back to the resting pose.
            dragYaw += velocity
            velocity *= 0.94
            dragYaw *= 1 - Math.min(1, dt * 0.6)
            dragPitch *= 1 - Math.min(1, dt * 1.2)
        }
        const sway = Math.sin(time * 0.18) * 0.22
        yaw += (restYaw + sway - yaw) * Math.min(1, dt * 1.1)
        pitch += (restPitch - pitch) * Math.min(1, dt * 1.1)
        globe.rotation.set(pitch + dragPitch, yaw + dragYaw, 0)

        if (sendStart >= 0) {
            const s = (time - sendStart) / 2.4
            shared.uSend.value = s < 1 ? s : 0
            if (s >= 1) sendStart = -1
        }

        renderer.render(scene, camera)

        if (onPin) {
            globe.updateMatrixWorld()
            projected.copy(home).multiplyScalar(1.34).applyMatrix4(globe.matrixWorld)
            const facing = home.clone().applyMatrix4(globe.matrixWorld).z > 0.15
            projected.project(camera)
            onPin((projected.x * 0.5 + 0.5) * width, (-projected.y * 0.5 + 0.5) * height, facing)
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
        start,
        stop,
        /** Signals back out from Nador to every city, and a shockwave. */
        send() {
            sendStart = time
        },
        dispose() {
            stop()
            resizeObserver.disconnect()
            document.removeEventListener('visibilitychange', onVisibility)
            canvas.removeEventListener('pointerdown', onDown)
            canvas.removeEventListener('pointermove', onMove)
            canvas.removeEventListener('pointerup', onUp)
            canvas.removeEventListener('pointercancel', onUp)
            disposables.forEach((item) => item.dispose())
            renderer.dispose()
        },
    }
}
