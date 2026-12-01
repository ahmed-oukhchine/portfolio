import {
    AddEquation,
    BufferAttribute,
    BufferGeometry,
    Color,
    ColorManagement,
    CustomBlending,
    Group,
    OneFactor,
    OneMinusSrcAlphaFactor,
    PerspectiveCamera,
    Points,
    Scene,
    ShaderMaterial,
    Vector3,
    WebGLRenderer,
} from 'three'

/*
 * The page's 3D background: one cloud of particles that takes a different
 * shape for each section and bursts apart and reassembles between them.
 *
 *   0 hero        a network of nodes and links
 *   1 whoami      a globe (latitude and longitude lines)
 *   2 cases       a topology: a hub and seven project clusters
 *   3 toolkit     four stacked layers (the L1–L4 stack)
 *   4 event log   a double helix, a timeline
 *   5 contact     a beacon: radar rings and a rising beam
 *
 * All six shapes are uploaded once as vertex attributes; the shader blends
 * between the current pair, so a transition costs nothing on the CPU.
 *
 * Between sections, part of the cloud also gathers into the next section's
 * name, spelled in particles (getText), and bursts into the shape after.
 *
 * createSpaceScene(canvas, { theme, getMorph, getWarp, getText, pointer }) → { warp, dispose }
 *   getText()   { index, name, amount } for the interlude on screen, or null
 *   getWarp()   0…1, warp speed from scrolling through a chapter gate
 *   warp()      a jump to light speed, for a jump between sections
 *   getMorph()  0…5, where the page is (fractions mid-transition)
 *   pointer     { x, y, active } in -1…1, for a gentle tilt
 */

ColorManagement.enabled = false

const SHAPES = 6
const CAMERA_Z = 14
const BASE_FOV = 45

const PALETTES = {
    dark: {
        additive: true,
        alpha: 0.95,
        colors: ['#22b8cf', '#8b7cf6', '#22b8cf', '#2fbf71', '#f2a93b', '#2fbf71'],
    },
    light: {
        additive: false,
        alpha: 0.5,
        colors: ['#0a7c8e', '#5b48c4', '#0a7c8e', '#15803d', '#a16207', '#15803d'],
    },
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

/* ---------- Shapes (each returns n points) ---------- */

const gauss = (random) => (random() + random() + random() - 1.5) / 1.5

function network(n, random) {
    const nodes = Array.from({ length: 46 }, () => [gauss(random) * 4.2, gauss(random) * 3.2, gauss(random) * 2.4])
    const edges = []
    nodes.forEach((a, i) => {
        nodes
            .map((b, j) => [j, (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2])
            .filter(([j]) => j !== i)
            .sort((x, y) => x[1] - y[1])
            .slice(0, 2 + (i % 3 === 0 ? 1 : 0))
            .forEach(([j]) => edges.push([i, j]))
    })
    return Array.from({ length: n }, () => {
        if (random() < 0.28) {
            const node = nodes[Math.floor(random() * nodes.length)]
            return [node[0] + gauss(random) * 0.09, node[1] + gauss(random) * 0.09, node[2] + gauss(random) * 0.09]
        }
        const [i, j] = edges[Math.floor(random() * edges.length)]
        const t = random()
        const a = nodes[i]
        const b = nodes[j]
        return [a[0] + (b[0] - a[0]) * t + gauss(random) * 0.025, a[1] + (b[1] - a[1]) * t + gauss(random) * 0.025, a[2] + (b[2] - a[2]) * t + gauss(random) * 0.025]
    })
}

function globe(n, random) {
    const R = 3.3
    return Array.from({ length: n }, () => {
        const roll = random()
        let lat
        let lon
        if (roll < 0.4) {
            lat = (Math.round((random() - 0.5) * 10) / 10) * Math.PI // latitude lines
            lon = random() * Math.PI * 2
        } else if (roll < 0.7) {
            lat = (random() - 0.5) * Math.PI
            lon = (Math.round(random() * 16) / 16) * Math.PI * 2 // longitude lines
        } else {
            lat = Math.asin(random() * 2 - 1)
            lon = random() * Math.PI * 2
        }
        const r = roll < 0.7 ? R : R * (0.985 + random() * 0.03)
        return [Math.cos(lat) * Math.cos(lon) * r, Math.sin(lat) * r, Math.cos(lat) * Math.sin(lon) * r]
    })
}

function topology(n, random) {
    const clusters = Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2
        return [Math.cos(a) * 4, Math.sin(a * 2) * 0.6, Math.sin(a) * 2.6]
    })
    return Array.from({ length: n }, () => {
        const roll = random()
        if (roll < 0.14) return [gauss(random) * 0.55, gauss(random) * 0.55, gauss(random) * 0.55] // hub
        const c = clusters[Math.floor(random() * clusters.length)]
        if (roll < 0.66) return [c[0] + gauss(random) * 0.55, c[1] + gauss(random) * 0.55, c[2] + gauss(random) * 0.55]
        if (roll < 0.88) {
            const t = random() // spoke: hub → cluster
            return [c[0] * t + gauss(random) * 0.03, c[1] * t + gauss(random) * 0.03, c[2] * t + gauss(random) * 0.03]
        }
        const i = Math.floor(random() * clusters.length) // ring between clusters
        const a = clusters[i]
        const b = clusters[(i + 1) % clusters.length]
        const t = random()
        return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
    })
}

function layers(n, random) {
    const levels = [-2.4, -0.8, 0.8, 2.4]
    const tilt = -0.5
    return Array.from({ length: n }, () => {
        let x
        let y
        let z
        if (random() < 0.9) {
            y = levels[Math.floor(random() * levels.length)]
            const line = (Math.round((random() - 0.5) * 10) / 10) * 6
            const along = (random() - 0.5) * 6
            ;[x, z] = random() < 0.5 ? [line, along] : [along, line]
        } else {
            // Vertical links between the layers, at the corners.
            x = (random() < 0.5 ? -3 : 3)
            z = (random() < 0.5 ? -3 : 3)
            y = (random() - 0.5) * 4.8
        }
        // Tilt the stack toward the viewer.
        return [x, y * Math.cos(tilt) - z * Math.sin(tilt), y * Math.sin(tilt) + z * Math.cos(tilt)]
    })
}

function helix(n, random) {
    const turns = 2.6
    return Array.from({ length: n }, () => {
        const t = random()
        const y = 4.6 - t * 9.2
        const a = t * turns * Math.PI * 2
        if (random() < 0.72) {
            const strand = random() < 0.5 ? 0 : Math.PI
            return [Math.cos(a + strand) * 1.7 + gauss(random) * 0.05, y + gauss(random) * 0.05, Math.sin(a + strand) * 1.7 + gauss(random) * 0.05]
        }
        // Rungs: the events on the timeline.
        const rung = Math.round(t * 34) / 34
        const ra = rung * turns * Math.PI * 2
        const s = random() * 2 - 1
        return [Math.cos(ra) * 1.7 * s, 4.6 - rung * 9.2, Math.sin(ra) * 1.7 * s]
    })
}

function beacon(n, random) {
    return Array.from({ length: n }, () => {
        const roll = random()
        if (roll < 0.62) {
            const ring = 0.8 + Math.floor(random() * 6) * 0.65
            const a = random() * Math.PI * 2
            return [Math.cos(a) * ring, -1.6 + gauss(random) * 0.03, Math.sin(a) * ring]
        }
        if (roll < 0.88) return [gauss(random) * 0.12, -1.6 + random() ** 1.6 * 6.2, gauss(random) * 0.12] // the beam
        return [gauss(random) * 0.4, -1.6 + gauss(random) * 0.3, gauss(random) * 0.4]
    })
}

const BUILDERS = [network, globe, topology, layers, helix, beacon]

/* ---------- Shaders ---------- */

const VERTEX = /* glsl */ `
  attribute vec3 aP0; attribute vec3 aP1; attribute vec3 aP2;
  attribute vec3 aP3; attribute vec3 aP4; attribute vec3 aP5;
  attribute vec4 aRand;
  attribute vec3 aText;
  uniform float uText;
  uniform vec3 uTextColor;
  uniform float uTextLift;
  uniform float uMorph;
  uniform float uTime;
  uniform float uPixel;
  uniform float uScale;
  uniform float uSpin;
  uniform float uWarp;
  uniform float uScales[6];
  uniform vec3 uOffsets[6];
  uniform vec3 uColors[6];
  varying vec3 vColor;
  varying float vAlpha;

  vec3 shape(float k) {
    if (k < 0.5) return aP0;
    if (k < 1.5) return aP1;
    if (k < 2.5) return aP2;
    if (k < 3.5) return aP3;
    if (k < 4.5) return aP4;
    return aP5;
  }
  vec3 offsetOf(float k) {
    if (k < 0.5) return uOffsets[0];
    if (k < 1.5) return uOffsets[1];
    if (k < 2.5) return uOffsets[2];
    if (k < 3.5) return uOffsets[3];
    if (k < 4.5) return uOffsets[4];
    return uOffsets[5];
  }
  float scaleOf(float k) {
    if (k < 0.5) return uScales[0];
    if (k < 1.5) return uScales[1];
    if (k < 2.5) return uScales[2];
    if (k < 3.5) return uScales[3];
    if (k < 4.5) return uScales[4];
    return uScales[5];
  }
  // Each shape turns on its own vertical axis, then moves to its place.
  vec3 place(vec3 q, float k) {
    float c = cos(uSpin);
    float s = sin(uSpin);
    q = vec3(c * q.x + s * q.z, q.y, -s * q.x + c * q.z);
    return q * scaleOf(k) * uScale + offsetOf(k);
  }
  vec3 colorOf(float k) {
    if (k < 0.5) return uColors[0];
    if (k < 1.5) return uColors[1];
    if (k < 2.5) return uColors[2];
    if (k < 3.5) return uColors[3];
    if (k < 4.5) return uColors[4];
    return uColors[5];
  }

  void main() {
    float from = floor(uMorph);
    float to = min(from + 1.0, 5.0);
    float f = uMorph - from;
    // Each particle leaves a little earlier or later: the shape dissolves
    // and rebuilds instead of sliding as one block.
    float delay = aRand.x * 0.35;
    float g = clamp((f - delay) / 0.65, 0.0, 1.0);
    g = g * g * (3.0 - 2.0 * g);

    vec3 a = place(shape(from), from);
    vec3 b = place(shape(to), to);
    vec3 p = mix(a, b, g);
    // Burst: halfway through, particles fly out along their own direction.
    vec3 dir = normalize(aRand.yzw - 0.5 + 0.0001);
    p += dir * sin(3.14159 * g) * (1.6 + aRand.x * 2.4);
    // Life: a slow shimmer so the shape never looks frozen.
    p += 0.04 * vec3(sin(uTime * 1.3 + aRand.y * 30.0), sin(uTime * 1.1 + aRand.z * 30.0), sin(uTime * 0.9 + aRand.w * 30.0));

    // The name: most of the particles (85%) leave the shape and spell it,
    // each a little earlier or later so the letters gather like a swarm.
    float spell = step(aRand.y, 0.85);
    float k = clamp((uText - aRand.x * 0.3) / 0.7, 0.0, 1.0);
    k = k * k * (3.0 - 2.0 * k) * spell;
    // A barely-there shimmer: enough to feel alive, not enough to blur edges.
    vec3 letter = aText + 0.006 * vec3(sin(uTime * 2.1 + aRand.z * 30.0), sin(uTime * 1.7 + aRand.w * 30.0), 0.0);
    p = mix(p, letter, k);

    // Warp: the cloud stretches out and rushes at the camera.
    // (letters being spelled hold still)
    p.xy *= 1.0 + uWarp * (0.3 + aRand.y * 0.6) * (1.0 - k);
    p.z += uWarp * (1.5 + aRand.x * 7.5) * (1.0 - k);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float depth = max(-mv.z, 0.1);
    float spark = step(0.97, aRand.w);
    gl_PointSize = (1.7 + aRand.z * 1.6 + spark * 2.4) * uPixel * ${CAMERA_Z.toFixed(1)} / depth;
    gl_Position = projectionMatrix * mv;
    // Letters: the section's colour, lifted toward white on the dark theme.
    vColor = mix(mix(colorOf(from), colorOf(to), g), mix(uTextColor, vec3(1.0), uTextLift), k);
    // Particles in flight are brighter; far ones fade.
    vAlpha = (0.45 + aRand.y * 0.55 + sin(3.14159 * g) * 0.4 + uWarp * 0.6) * smoothstep(30.0, 3.0, depth);
    // While the name is spelled, the rest of the cloud all but disappears,
    // and every letter particle is the same small, solid dot: crisp edges.
    vAlpha *= mix(1.0, 0.06, uText * (1.0 - spell));
    vAlpha = mix(vAlpha, 1.0, k);
    gl_PointSize = mix(gl_PointSize, 4.6 * uPixel * ${CAMERA_Z.toFixed(1)} / depth, k);
  }
`

const FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = (smoothstep(0.2, 0.0, d) + smoothstep(0.5, 0.0, d) * 0.35) * vAlpha * uOpacity;
    if (a < 0.004) discard;
    gl_FragColor = vec4(vColor * a, a);
  }
`

/* ---------- Scene ---------- */

export function createSpaceScene(canvas, { theme = 'dark', getMorph, getWarp, getText, pointer }) {
    const palette = PALETTES[theme] ?? PALETTES.dark
    const random = mulberry32(777)
    const small = window.innerWidth < 760
    const count = small ? 10000 : 26000
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75)

    const renderer = new WebGLRenderer({ canvas, alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' })
    renderer.setPixelRatio(dpr)
    renderer.setClearColor(0x000000, 0)

    const scene = new Scene()
    const camera = new PerspectiveCamera(BASE_FOV, 1, 0.1, 100)
    camera.position.set(0, 0, CAMERA_Z)
    const group = new Group()
    scene.add(group)

    const geometry = new BufferGeometry()
    BUILDERS.forEach((build, k) => {
        const points = build(count, random)
        const array = new Float32Array(count * 3)
        points.forEach((p, i) => array.set(p, i * 3))
        geometry.setAttribute(`aP${k}`, new BufferAttribute(array, 3))
        if (k === 0) geometry.setAttribute('position', new BufferAttribute(array, 3))
    })
    geometry.setAttribute('aText', new BufferAttribute(new Float32Array(count * 3), 3))
    const rand = new Float32Array(count * 4)
    for (let i = 0; i < rand.length; i += 1) rand[i] = random()
    geometry.setAttribute('aRand', new BufferAttribute(rand, 4))

    // Where each shape sits: beside the content on wide screens, centred
    // and smaller on phones.
    // The cards are frosted glass, so the shapes can sit behind the content
    // and glow through it.
    const side = small ? 0 : 1
    const offsets = [
        [1.2 * side, 0, -2],
        [4.4 * side, 0, -1],
        [0, 0, -2],
        [0, -0.2, -2],
        [4.6 * side, 0, -2.5], // the event log: beside its journey line, not on it
        [0, -0.6, -1],
    ].map(([x, y, z]) => new Vector3(x, y, z))
    const scales = small ? [1.2, 1, 1.1, 1, 0.95, 1.05] : [1.9, 1.25, 1.85, 1.5, 1.0, 1.5]

    const material = new ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        uniforms: {
            uMorph: { value: 0 },
            uTime: { value: 0 },
            uPixel: { value: dpr },
            uScale: { value: small ? 0.62 : 1 },
            uSpin: { value: 0 },
            uWarp: { value: 0 },
            uText: { value: 0 },
            uTextColor: { value: new Color(palette.colors[0]) },
            uTextLift: { value: palette.additive ? 0.3 : 0 },
            uScales: { value: scales },
            uOpacity: { value: palette.alpha },
            uOffsets: { value: offsets },
            uColors: { value: palette.colors.map((hex) => new Color(hex)) },
        },
        depthTest: false,
        depthWrite: false,
        transparent: true,
    })
    material.blending = CustomBlending
    material.blendEquation = AddEquation
    material.blendSrc = OneFactor
    material.blendDst = palette.additive ? OneFactor : OneMinusSrcAlphaFactor
    material.blendSrcAlpha = OneFactor
    material.blendDstAlpha = OneMinusSrcAlphaFactor

    const points = new Points(geometry, material)
    points.frustumCulled = false
    group.add(points)

    /** Lays the name out as points on the z = 0 plane, facing the camera. */
    function spellText(name) {
        const text = name.toUpperCase()
        const canvas2d = document.createElement('canvas')
        canvas2d.width = 1800
        canvas2d.height = 360
        const g = canvas2d.getContext('2d', { willReadFrequently: true })
        g.font = '900 250px "Inter Variable", Inter, system-ui, sans-serif'
        if ('letterSpacing' in g) g.letterSpacing = '-6px'
        const measured = g.measureText(text).width
        const fit = Math.min(1, 1700 / measured)
        g.setTransform(fit, 0, 0, fit, (1800 - measured * fit) / 2, 180 + 82 * fit)
        g.fillStyle = '#fff'
        g.fillText(text, 0, 0)
        const data = g.getImageData(0, 0, 1800, 360).data
        const points = []
        for (let y = 0; y < 360; y += 2) {
            for (let x = 0; x < 1800; x += 2) {
                if (data[(y * 1800 + x) * 4 + 3] > 128) points.push([x, y])
            }
        }
        if (!points.length) return
        // World size: on screen, about 80% of the width (the shapes sit a
        // little deeper than z = 0, hence the factor above 0.8),
        // measured with the resting lens (not the wider one used mid-warp).
        const visibleHeight = 2 * CAMERA_Z * Math.tan(((BASE_FOV / 2) * Math.PI) / 180)
        const width = Math.min(visibleHeight * camera.aspect * 0.9, 17)
        const scale = width / (measured * fit)
        const left = (1800 - measured * fit) / 2
        const target = geometry.attributes.aText.array
        for (let i = 0; i < count; i += 1) {
            const [x, y] = points[Math.floor(random() * points.length)]
            target[i * 3] = (x - left - (measured * fit) / 2 + (random() - 0.5)) * scale
            target[i * 3 + 1] = (180 - y) * scale + 0.4
            target[i * 3 + 2] = (random() - 0.5) * 0.05
        }
        geometry.attributes.aText.needsUpdate = true
    }

    const resize = () => {
        const width = window.innerWidth
        const height = window.innerHeight
        renderer.setSize(width, height, false)
        camera.aspect = width / height
        camera.updateProjectionMatrix()
    }
    resize()
    window.addEventListener('resize', resize)

    let frame = 0
    let last = 0
    let time = 0
    let morph = getMorph()
    let tiltX = 0
    let tiltY = 0
    let running = false
    let warpStart = -1
    let spelled = ''
    let textAmount = 0
    let gateWarp = 0

    function tick(now) {
        frame = requestAnimationFrame(tick)
        const dt = Math.min(0.05, last ? (now - last) / 1000 : 0)
        last = now
        time += dt
        // Follow the scroll, smoothly.
        morph += (getMorph() - morph) * Math.min(1, dt * 3.5)
        material.uniforms.uMorph.value = morph
        material.uniforms.uTime.value = time
        // Slow turn, plus a tilt toward the cursor.
        const px = pointer?.active ? pointer.x : 0
        const py = pointer?.active ? pointer.y : 0
        tiltX += (py * 0.16 - tiltX) * Math.min(1, dt * 2)
        tiltY += (px * 0.3 - tiltY) * Math.min(1, dt * 2)
        material.uniforms.uSpin.value = time * 0.12
        group.rotation.set(tiltX, tiltY, 0)
        // The interlude's name: rebuild the letters when it changes, then
        // ease how strongly the particles hold them.
        const text = getText?.()
        if (text?.name && text.name !== spelled) {
            spelled = text.name
            spellText(text.name)
            material.uniforms.uTextColor.value.set(palette.colors[Math.max(0, text.index)] ?? palette.colors[0])
        }
        textAmount += ((text?.amount ?? 0) - textAmount) * Math.min(1, dt * 8)
        material.uniforms.uText.value = textAmount

        // Warp envelope: a fast surge, then a long settle.
        let warp = 0
        if (warpStart >= 0) {
            const w = time - warpStart
            warp = w < 0.18 ? w / 0.18 : Math.exp(-(w - 0.18) * 2.8)
            if (w > 2.5) warpStart = -1
        }
        // Scrolling through a gate warps too, following the scroll smoothly.
        gateWarp += ((getWarp?.() ?? 0) - gateWarp) * Math.min(1, dt * 6)
        warp = Math.max(warp, gateWarp * 0.85)
        material.uniforms.uWarp.value = warp
        const fov = BASE_FOV + warp * 24
        if (camera.fov !== fov) {
            camera.fov = fov
            camera.updateProjectionMatrix()
        }
        renderer.render(scene, camera)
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
    start()

    return {
        warp() {
            warpStart = time
        },
        dispose() {
            stop()
            document.removeEventListener('visibilitychange', onVisibility)
            window.removeEventListener('resize', resize)
            geometry.dispose()
            material.dispose()
            renderer.dispose()
        },
    }
}
