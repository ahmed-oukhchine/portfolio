import {
    AddEquation,
    BufferAttribute,
    BufferGeometry,
    Color,
    ColorManagement,
    CustomBlending,
    LineSegments,
    Mesh,
    NoBlending,
    OneFactor,
    OneMinusSrcAlphaFactor,
    OrthographicCamera,
    PerspectiveCamera,
    PlaneGeometry,
    Points,
    Scene,
    ShaderMaterial,
    Vector2,
    Vector3,
    WebGLRenderer,
    WebGLRenderTarget,
} from 'three'

/*
 * "Signal from noise": the cinematic intro, in plain three.js so this file
 * and three.js only download when the intro plays.
 *
 *   0.0 – 1.2  out of hyperspace: light streaks rush past, the camera
 *              punches in and the particles arrive from deep space
 *   0.6 – 2.4  a storm of glowing particles (the noise a SOC sees) swirls
 *              in depth, out-of-focus near and far (depth of field); a few
 *              red threats drift through it
 *   2.4 – 3.8  a scan beam sweeps across; every particle it passes either
 *              locks into the visitor's name (the signal), dims (noise
 *              filtered out) or, for threats, flashes and disappears
 *   3.85       the name locks: a shockwave rips through the noise and the
 *              picture tears (glitch bands)
 *   3.8 – 5.0  the name hangs in 3D while the camera orbits around it;
 *              a wave of light runs across it, letter by letter
 *   5.0 – 6.1  the camera settles square-on and the letters fly to the exact
 *              pixels of the real page title
 *   5.7 – 6.55 the dark backdrop fades, the page appears around the name,
 *              then the real title takes over from the particles
 *
 * Everything is drawn into an offscreen image first and finished in one
 * pass: bloom (dark theme), chromatic aberration on the big moments, film
 * grain. All of it fades out before the landing, so the last frames are the
 * plain image, pixel for pixel.
 *
 * The world is scaled so that, with the final camera, 1 unit on the z = 0
 * plane is exactly 100 CSS pixels on screen; that is what lets particles
 * land on the DOM text.
 */

// Colours are used exactly as written (sRGB in, sRGB out).
ColorManagement.enabled = false

const PX = 0.01 // world units per CSS pixel on the z = 0 plane
const FOV = 38
const T = {
    arrive: 1.2,
    beam: 2.4,
    beamSpan: 1.4,
    shock: 3.85,
    found: 4.0,
    hand: 5.0,
    settle: [4.75, 5.85],
    landing: 5.7,
    done: 6.55,
}

const ARMS = 5

const clamp01 = (v) => Math.min(1, Math.max(0, v))
const smoothstep = (a, b, v) => {
    const x = clamp01((v - a) / (b - a))
    return x * x * (3 - 2 * x)
}
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2)

function mulberry32(seed) {
    let a = seed
    return () => {
        a = (a + 0x6d2b79f5) | 0
        let t = Math.imul(a ^ (a >>> 15), 1 | a)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

/* ---------- The name, as points ---------- */

/**
 * Draws the title words where the page has them and returns sample points
 * (CSS pixels). Falls back to a centred name when there is no layout.
 */
function sampleTitle(layout, width, height, step, random) {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const g = canvas.getContext('2d', { willReadFrequently: true })
    g.fillStyle = '#fff'
    g.textBaseline = 'alphabetic'

    let words = layout?.words
    let font = layout?.font
    let spacing = layout?.letterSpacing ?? 0
    if (!words?.length) {
        const size = Math.min(width * 0.09, 110)
        font = `800 ${size}px "Inter Variable", system-ui, sans-serif`
        spacing = -0.04 * size
        g.font = font
        const name = layout?.text || 'Ahmed Oukhchine'
        const w = g.measureText(name).width
        words = [{ text: name, left: (width - w) / 2, top: height / 2 - size * 0.6, height: size * 1.2 }]
    }
    g.font = font
    if ('letterSpacing' in g) g.letterSpacing = `${spacing}px`

    let minX = Infinity
    let minY = Infinity
    let maxX = -Infinity
    let maxY = -Infinity
    words.forEach((word) => {
        const m = g.measureText(word.text)
        const ascent = m.fontBoundingBoxAscent ?? m.actualBoundingBoxAscent
        const descent = m.fontBoundingBoxDescent ?? m.actualBoundingBoxDescent
        const baseline = word.top + ascent * (word.height / (ascent + descent))
        g.fillText(word.text, word.left, baseline)
        minX = Math.min(minX, word.left)
        maxX = Math.max(maxX, word.left + m.width)
        minY = Math.min(minY, word.top)
        maxY = Math.max(maxY, word.top + word.height)
    })

    const x0 = Math.max(0, Math.floor(minX) - 4)
    const y0 = Math.max(0, Math.floor(minY) - 4)
    const x1 = Math.min(width, Math.ceil(maxX) + 8)
    const y1 = Math.min(height, Math.ceil(maxY) + 4)
    if (x1 <= x0 || y1 <= y0) return []
    const data = g.getImageData(x0, y0, x1 - x0, y1 - y0).data
    const rowWidth = x1 - x0
    const points = []
    const s = Math.max(1, Math.round(step))
    for (let y = 0; y < y1 - y0; y += s) {
        for (let x = 0; x < rowWidth; x += s) {
            if (data[(y * rowWidth + x) * 4 + 3] > 140) {
                points.push([x0 + x + (random() - 0.5) * s * 0.6, y0 + y + (random() - 0.5) * s * 0.6])
            }
        }
    }
    return points
}

/* ---------- Shaders ---------- */

const VERTEX = /* glsl */ `
  attribute vec3 aBase;
  attribute vec3 aTarget;
  attribute vec4 aRand;
  attribute float aKind;   // 0 noise, 1 name, 2 threat
  attribute float aLock;   // when the scan beam reaches it

  uniform float uTime;
  uniform float uPixel;
  uniform float uDistance; // camera distance at which 1 unit = 100 px
  uniform float uFocus;
  uniform float uScaleA;
  uniform vec3 uCentreA;
  uniform vec3 uCentreB;
  uniform float uHand;
  uniform float uArrive;
  uniform float uShock;
  uniform float uNoiseFade;
  uniform float uTextSize;
  uniform vec3 uNoise;
  uniform vec3 uText;
  uniform vec3 uFinal;
  uniform vec3 uThreat;
  uniform vec3 uFlash;
  uniform vec3 uSweepColor;
  uniform float uSweep;    // x of the light wave crossing the locked name

  varying vec3 vColor;
  varying float vAlpha;
  varying float vSoft;

  vec3 storm(vec3 b, vec4 r, float t) {
    float radius = length(b.xz);
    float angle = atan(b.z, b.x) + t * (0.1 + 0.22 / (1.0 + radius * 0.25)) * (0.7 + r.x * 0.6);
    vec3 p = vec3(cos(angle) * radius, b.y, sin(angle) * radius);
    p += 0.3 * vec3(
      sin(t * 0.9 + b.y * 1.3 + r.y * 6.28),
      sin(t * 0.7 + b.x * 1.1 + r.z * 6.28),
      sin(t * 0.8 + b.z * 1.7 + r.w * 6.28));
    p.y += sin(t * 0.35 + b.x * 0.4) * 0.25;
    return p;
  }

  void main() {
    float t = uTime;
    vec3 p = storm(aBase, aRand, t);
    float lockP = smoothstep(aLock, aLock + 0.75, t);
    float flash = exp(-pow((t - aLock) / 0.09, 2.0));
    vec3 col = uNoise;
    float alpha = 0.35 + aRand.y * 0.45;
    float size = 1.0 + aRand.z * 1.5;
    float sharp = 0.0;
    if (aRand.z > 0.965) { size *= 2.3; alpha = min(1.0, alpha * 1.6); }

    // Out of hyperspace: every particle arrives from deep space, the far
    // ones last, and is brightest while in flight.
    float arrive = smoothstep(0.0, uArrive * (0.55 + aRand.x * 0.45), t);
    float flight = 1.0 - arrive;
    p.z -= flight * flight * flight * (34.0 + aRand.y * 60.0);
    alpha *= 1.0 + flight * 1.5;

    // The shockwave when the name locks: a ring that rips out through the
    // noise from the name, pushing and lighting what it passes.
    float st = t - uShock;
    float wave = 0.0;
    if (st > 0.0 && st < 2.2) {
      vec3 away = p - uCentreA;
      float d = length(away.xz * vec2(1.0, 1.4)) + abs(away.y) * 0.3;
      wave = exp(-pow((d - st * 10.0) / 1.1, 2.0)) * (1.0 - st / 2.2);
    }

    if (aKind > 0.5 && aKind < 1.5) {
      // The name: first big and centred in 3D (A), then exactly on the page title (B).
      vec3 A = (aTarget - uCentreB) * uScaleA + uCentreA;
      A.z += (aRand.w - 0.5) * 0.5 * uScaleA * (1.0 - smoothstep(uHand - 0.2, uHand + 0.6, t));
      float e = lockP * lockP * (3.0 - 2.0 * lockP);
      // Once locked, a wave of light runs across the name, lifting each
      // letter toward the camera as it passes.
      float sweep = exp(-pow((A.x - uSweep) / 0.95, 2.0)) * lockP * (1.0 - smoothstep(uHand - 0.1, uHand + 0.4, t));
      A.z += sweep * 0.45 * uScaleA;
      p = mix(p, A, e);
      float h = smoothstep(uHand + aRand.x * 0.3, uHand + 0.8 + aRand.x * 0.3, t);
      h = h * h * (3.0 - 2.0 * h);
      p = mix(p, aTarget, h);
      col = mix(uNoise, uText, lockP);
      col = mix(col, uFinal, smoothstep(uHand + 0.5, uHand + 1.3, t));
      alpha = mix(alpha, 0.95, lockP);
      size = mix(size, uTextSize * mix(uScaleA, 1.0, h), lockP);
      sharp = lockP;
      // The lock: every letter flares at once.
      float nf = exp(-pow((t - uShock - 0.04) / 0.14, 2.0));
      col = mix(col, uFlash, nf * 0.9);
      size *= 1.0 + nf * 0.7;
      col = mix(col, uSweepColor, sweep);
      size *= 1.0 + sweep * 0.9;
      alpha = min(1.0, alpha + sweep * 0.3);
    } else if (aKind > 1.5) {
      // A threat: red, flares as the beam hits it, then gone.
      col = uThreat;
      alpha = 0.95;
      size = 2.6;
      alpha *= 1.0 - smoothstep(aLock + 0.05, aLock + 0.3, t);
      flash *= 2.0;
    } else {
      // Noise, filtered out: dims once scanned, then fades for the landing.
      alpha *= mix(1.0, 0.28, smoothstep(aLock, aLock + 0.6, t));
      alpha *= 1.0 - uNoiseFade;
      p += normalize(p - uCentreA + 0.0001) * wave * (1.2 + aRand.z * 1.6);
      alpha = min(1.0, alpha + wave * 0.8 * (1.0 - uNoiseFade));
      col = mix(col, uFlash, wave * 0.75);
      size *= 1.0 + wave * 0.8;
    }
    // The beam's touch: a flash toward the flash colour (works on light and dark).
    col = mix(col, aKind > 1.5 ? uThreat : uFlash, clamp(flash, 0.0, 1.0) * 0.85);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float depth = max(-mv.z, 0.05);
    // Depth of field: out-of-focus particles grow soft and faint.
    float coc = clamp(abs(depth - uFocus) * 0.5, 0.0, 7.0) * (1.0 - sharp * 0.92);
    gl_PointSize = min(90.0, size * (1.0 + coc * 1.3) * uPixel * uDistance / depth);
    vAlpha = alpha / (1.0 + coc * coc * 0.55);
    vSoft = clamp(coc / 3.0, 0.0, 1.0);
    vColor = col;
    gl_Position = projectionMatrix * mv;
  }
`

const FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vSoft;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = smoothstep(0.5 * (0.32 + vSoft * 0.62), 0.0, d);
    float halo = smoothstep(0.5, 0.0, d) * 0.3;
    float a = (core + halo) * vAlpha;
    if (a < 0.004) discard;
    gl_FragColor = vec4(vColor * a, a); // premultiplied
  }
`

const BEAM_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const BEAM_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float across = 1.0 - abs(vUv.x - 0.5) * 2.0;           // 1 at the centre line
    float core = pow(across, 18.0);
    float glow = pow(across, 3.0) * 0.35;
    float ends = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.75, vUv.y);
    float a = (core + glow) * ends * uOpacity;
    gl_FragColor = vec4(uColor * a, a);
  }
`

const STREAK_VERTEX = /* glsl */ `
  attribute vec4 aSeed;  // x, y, starting depth, speed
  attribute float aEnd;  // 0 tail, 1 head
  uniform float uTime;
  uniform float uWarp;
  varying float vAlpha;
  void main() {
    float depth = 90.0;
    float z = mod(aSeed.z + uTime * aSeed.w, depth) - depth; // in front of the camera, rushing at it
    float len = uWarp * aSeed.w * 0.16;
    vec3 p = vec3(aSeed.xy, z - (1.0 - aEnd) * len);
    vAlpha = uWarp * smoothstep(-depth, -depth * 0.6, z) * mix(0.15, 1.0, aEnd);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`
const STREAK_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    gl_FragColor = vec4(uColor * vAlpha, vAlpha);
  }
`

const QUAD_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`
// Bright parts, downsampled (four taps, so thin points are not lost).
const BRIGHT_FRAGMENT = /* glsl */ `
  uniform sampler2D tMap;
  uniform vec2 uTexel;
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(tMap, vUv + uTexel * vec2(-1.0, -1.0)) + texture2D(tMap, vUv + uTexel * vec2(1.0, -1.0))
           + texture2D(tMap, vUv + uTexel * vec2(-1.0, 1.0)) + texture2D(tMap, vUv + uTexel * vec2(1.0, 1.0));
    c *= 0.25;
    float l = max(c.r, max(c.g, c.b));
    gl_FragColor = c * smoothstep(0.16, 0.8, l);
  }
`
const BLUR_FRAGMENT = /* glsl */ `
  uniform sampler2D tMap;
  uniform vec2 uStep;
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(tMap, vUv) * 0.227;
    c += (texture2D(tMap, vUv + uStep * 1.385) + texture2D(tMap, vUv - uStep * 1.385)) * 0.316;
    c += (texture2D(tMap, vUv + uStep * 3.231) + texture2D(tMap, vUv - uStep * 3.231)) * 0.070;
    gl_FragColor = c;
  }
`
const FINISH_FRAGMENT = /* glsl */ `
  uniform sampler2D tScene;
  uniform sampler2D tBloom;
  uniform float uBloom;
  uniform float uAberration;
  uniform float uGrain;
  uniform float uGlitch;
  uniform float uTime;
  uniform vec2 uRes;
  varying vec2 vUv;
  float hash(float n) { return fract(sin(n) * 43758.5453); }
  void main() {
    vec2 uv = vUv;
    float tear = 0.0;
    if (uGlitch > 0.001) {
      // The lock tears the picture: random bands jump sideways, re-rolled
      // every few frames, with the colour channels split inside them.
      float roll = floor(uTime * 24.0);
      float band = floor(uv.y * mix(14.0, 38.0, hash(roll * 1.7)));
      float r = hash(band * 13.1 + roll * 7.3);
      tear = step(0.62, r) * (hash(band + roll) - 0.5) * 0.12 * uGlitch;
      uv.x += tear;
    }
    vec4 c = texture2D(tScene, uv);
    float split = uAberration + abs(tear) * 0.6;
    if (split > 0.00001) {
      // Red and blue pulled apart, more toward the edges.
      vec2 off = (vUv - 0.5) * uAberration + vec2(tear * 0.6, 0.0);
      vec4 r = texture2D(tScene, uv + off);
      vec4 b = texture2D(tScene, uv - off);
      c = vec4(r.r, c.g, b.b, max(c.a, max(r.a, b.a)));
    }
    if (uBloom > 0.0001) {
      vec3 glow = texture2D(tBloom, uv).rgb * uBloom;
      c.rgb += glow;
      c.a = max(c.a, max(glow.r, max(glow.g, glow.b)));
    }
    if (uGrain > 0.0001) {
      float n = fract(sin(dot(floor(vUv * uRes) + fract(uTime * 7.0) * 91.0, vec2(12.9898, 78.233))) * 43758.5453);
      c.rgb += (n - 0.5) * uGrain * c.a;
    }
    c = clamp(c, 0.0, 1.0);
    gl_FragColor = vec4(min(c.rgb, vec3(c.a)), c.a);
  }
`

/* ---------- Scene ---------- */

/* Dark: light glowing on a deep stage (additive). Light: ink on a pale
   stage (normal blending), landing in the page's own ink colour. */
const PALETTE = {
    dark: { noise: '#4f9fc4', text: '#e9fbff', final: '#e6ecf5', threat: '#ff4d5e', beam: '#7fe9ff', flash: '#bff4ff', additive: true },
    light: { noise: '#3d7f9c', text: '#0b4f61', final: '#0f1729', threat: '#d23a3a', beam: '#0a7c8e', flash: '#0a7c8e', additive: false },
}

function premultipliedBlending(material, additive) {
    material.blending = CustomBlending
    material.blendEquation = AddEquation
    material.blendSrc = OneFactor
    material.blendDst = additive ? OneFactor : OneMinusSrcAlphaFactor
    material.blendSrcAlpha = OneFactor
    material.blendDstAlpha = OneMinusSrcAlphaFactor
    return material
}

/**
 * createSignalScene(canvas, options) → { skip, dispose }
 *   options.layout   where the real title is (see SignalIntro.measureTitle)
 *   options.theme    'dark' | 'light': a deep stage with glowing light, or a
 *                    pale stage with ink particles
 *   options.speed    time scale (testing: ?intro&introSpeed=0.2)
 *   options.onPhase(name)  'arriving' | 'scanning' | 'isolating' | 'found' | 'landing'
 *   options.onFrame(t, scanned)  every frame: the clock, and how much of the
 *                    storm the beam has covered (0 → 1)
 *   options.onDone()
 */
export function createSignalScene(canvas, { layout, theme = 'dark', speed = 1, onPhase, onFrame, onDone } = {}) {
    const colors = PALETTE[theme] ?? PALETTE.dark
    const random = mulberry32(20261123)
    const width = window.innerWidth
    const height = window.innerHeight
    const small = width < 700
    const dpr = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.75)

    // Camera framing: at this distance the z = 0 plane maps 1:1 to the screen.
    const distance = (height * PX) / 2 / Math.tan(((FOV / 2) * Math.PI) / 180)

    /* The name. */
    const step = 2 // whole pixels: the samples must land on the bitmap grid
    let titlePoints = sampleTitle(layout, width, height, step, random)
    const maxText = small ? 14000 : 26000
    if (titlePoints.length > maxText) {
        // Even thinning keeps the letters uniform.
        const keep = maxText / titlePoints.length
        titlePoints = titlePoints.filter(() => random() < keep)
    }
    const toWorld = ([sx, sy]) => [(sx - width / 2) * PX, -(sy - height / 2) * PX, 0]
    const targets = titlePoints.map(toWorld)
    let bMinX = Infinity
    let bMaxX = -Infinity
    let bMinY = Infinity
    let bMaxY = -Infinity
    targets.forEach(([x, y]) => {
        bMinX = Math.min(bMinX, x)
        bMaxX = Math.max(bMaxX, x)
        bMinY = Math.min(bMinY, y)
        bMaxY = Math.max(bMaxY, y)
    })
    const centreB = new Vector3((bMinX + bMaxX) / 2, (bMinY + bMaxY) / 2, 0)
    const viewWidth = width * PX
    const scaleA = Math.min(3, Math.max(1, (viewWidth * (small ? 0.86 : 0.66)) / Math.max(0.01, bMaxX - bMinX)))
    const centreA = new Vector3(0, small ? 0.2 : 0.35, 0)

    // The beam crosses the big name from left to right.
    const aMinX = (bMinX - centreB.x) * scaleA + centreA.x
    const aMaxX = (bMaxX - centreB.x) * scaleA + centreA.x
    const lockAt = (x) => T.beam + clamp01((x - aMinX) / Math.max(0.01, aMaxX - aMinX)) * T.beamSpan

    /* Particles. */
    const total = small ? 36000 : 80000
    const textCount = targets.length
    const count = Math.max(total, textCount + 8000)
    const base = new Float32Array(count * 3)
    const target = new Float32Array(count * 3)
    const rand = new Float32Array(count * 4)
    const kind = new Float32Array(count)
    const lock = new Float32Array(count)
    const spread = Math.max(viewWidth * 0.75, 7)
    for (let i = 0; i < count; i += 1) {
        // Storm: a vortex of data streams (spiral arms) inside a looser
        // cloud, so it has shape and flow rather than an even haze.
        let bx
        let by
        let bz
        if (random() < 0.64) {
            const arm = Math.floor(random() * ARMS)
            const u = random()
            const r = spread * (0.1 + u * 0.95)
            const a = (arm / ARMS) * Math.PI * 2 + u * 3.4 + (random() - 0.5) * (0.42 - u * 0.2)
            bx = Math.cos(a) * r
            bz = Math.sin(a) * r * 0.62
            by = (random() + random() + random() - 1.5) * (0.25 + u * 0.7)
        } else {
            const r = spread * Math.sqrt(random()) * (0.25 + random() * 0.85)
            const a = random() * Math.PI * 2
            bx = Math.cos(a) * r
            bz = Math.sin(a) * r * 0.62
            by = (random() - 0.5) * height * PX * 1.2
        }
        base.set([bx, by, bz], i * 3)
        rand.set([random(), random(), random(), random()], i * 4)
        if (i < textCount) {
            kind[i] = 1
            target.set(targets[i], i * 3)
            const ax = (targets[i][0] - centreB.x) * scaleA + centreA.x
            lock[i] = lockAt(ax) + (random() - 0.5) * 0.12
        } else {
            kind[i] = random() < 0.012 ? 2 : 0
            lock[i] = lockAt(bx) + (random() - 0.5) * 0.2
        }
    }

    const renderer = new WebGLRenderer({
        canvas,
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(dpr)
    renderer.setClearColor(0x000000, 0)
    renderer.setSize(width, height, false)

    const scene = new Scene()
    const camera = new PerspectiveCamera(FOV, width / height, 0.05, 400)

    const uniforms = {
        uTime: { value: 0 },
        uPixel: { value: dpr },
        uDistance: { value: distance },
        uFocus: { value: distance * 1.4 },
        uScaleA: { value: scaleA },
        uCentreA: { value: centreA },
        uCentreB: { value: centreB },
        uHand: { value: T.hand },
        uArrive: { value: T.arrive },
        uShock: { value: T.shock },
        uNoiseFade: { value: 0 },
        // Ink on a pale stage reads thinner than light on a dark one.
        uTextSize: { value: (small ? 2.3 : 2.6) * (colors.additive ? 1 : 1.25) },
        uNoise: { value: new Color(colors.noise) },
        uText: { value: new Color(colors.text) },
        uFinal: { value: new Color(colors.final) },
        uThreat: { value: new Color(colors.threat) },
        uFlash: { value: new Color(colors.flash) },
        uSweepColor: { value: new Color(colors.beam) },
        uSweep: { value: -1e4 },
    }

    // Two draw calls: the noise and the name (so the name draws on top).
    const makePoints = (from, to, additive) => {
        const geometry = new BufferGeometry()
        geometry.setAttribute('position', new BufferAttribute(base.slice(from * 3, to * 3), 3))
        geometry.setAttribute('aBase', new BufferAttribute(base.slice(from * 3, to * 3), 3))
        geometry.setAttribute('aTarget', new BufferAttribute(target.slice(from * 3, to * 3), 3))
        geometry.setAttribute('aRand', new BufferAttribute(rand.slice(from * 4, to * 4), 4))
        geometry.setAttribute('aKind', new BufferAttribute(kind.slice(from, to), 1))
        geometry.setAttribute('aLock', new BufferAttribute(lock.slice(from, to), 1))
        const material = premultipliedBlending(
            new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms, depthTest: false, depthWrite: false, transparent: true }),
            additive,
        )
        const points = new Points(geometry, material)
        points.frustumCulled = false
        scene.add(points)
        return { geometry, material }
    }
    const noisePoints = makePoints(textCount, count, colors.additive)
    const textPoints = makePoints(0, textCount, colors.additive)

    // The scan beam: a sheet of light (seen at an angle) plus a facing glow line.
    const beamHeight = height * PX * 1.5
    const beamUniforms = { uColor: { value: new Color(colors.beam) }, uOpacity: { value: 0 } }
    const beamMaterial = premultipliedBlending(
        new ShaderMaterial({ vertexShader: BEAM_VERTEX, fragmentShader: BEAM_FRAGMENT, uniforms: beamUniforms, depthTest: false, depthWrite: false, transparent: true }),
        colors.additive,
    )
    const sheetGeometry = new PlaneGeometry(6, beamHeight)
    const sheet = new Mesh(sheetGeometry, beamMaterial)
    sheet.rotation.y = Math.PI / 2
    const lineGeometry = new PlaneGeometry(0.5, beamHeight)
    const line = new Mesh(lineGeometry, beamMaterial)
    scene.add(sheet, line)

    // Hyperspace streaks: in the camera's own space, rushing at it.
    const streakCount = small ? 700 : 1600
    const streakSeed = new Float32Array(streakCount * 2 * 4)
    const streakEnd = new Float32Array(streakCount * 2)
    for (let i = 0; i < streakCount; i += 1) {
        const a = random() * Math.PI * 2
        const r = 0.6 + random() ** 0.6 * 9
        const seed = [Math.cos(a) * r, Math.sin(a) * r * 0.7, random() * 90, 40 + random() * 70]
        streakSeed.set(seed, i * 8)
        streakSeed.set(seed, i * 8 + 4)
        streakEnd[i * 2 + 1] = 1
    }
    const streakGeometry = new BufferGeometry()
    streakGeometry.setAttribute('position', new BufferAttribute(new Float32Array(streakCount * 2 * 3), 3))
    streakGeometry.setAttribute('aSeed', new BufferAttribute(streakSeed, 4))
    streakGeometry.setAttribute('aEnd', new BufferAttribute(streakEnd, 1))
    const streakUniforms = { uTime: uniforms.uTime, uWarp: { value: 1 }, uColor: { value: new Color(colors.beam) } }
    const streakMaterial = premultipliedBlending(
        new ShaderMaterial({ vertexShader: STREAK_VERTEX, fragmentShader: STREAK_FRAGMENT, uniforms: streakUniforms, depthTest: false, depthWrite: false, transparent: true }),
        colors.additive,
    )
    const streaks = new LineSegments(streakGeometry, streakMaterial)
    streaks.frustumCulled = false
    camera.add(streaks)
    scene.add(camera)

    /* Post-processing: scene → offscreen, bloom from a quarter-size copy,
       then one finishing pass to the screen. */
    const bufferSize = renderer.getDrawingBufferSize(new Vector2())
    const sceneTarget = new WebGLRenderTarget(bufferSize.x, bufferSize.y)
    const bloomW = Math.max(1, Math.round(bufferSize.x / 4))
    const bloomH = Math.max(1, Math.round(bufferSize.y / 4))
    const bloomA = new WebGLRenderTarget(bloomW, bloomH)
    const bloomB = new WebGLRenderTarget(bloomW, bloomH)
    const useBloom = colors.additive
    const quadScene = new Scene()
    const quadCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const quadGeometry = new PlaneGeometry(2, 2)
    const pass = (fragmentShader, passUniforms) =>
        new ShaderMaterial({ vertexShader: QUAD_VERTEX, fragmentShader, uniforms: passUniforms, blending: NoBlending, depthTest: false, depthWrite: false })
    const brightMaterial = pass(BRIGHT_FRAGMENT, { tMap: { value: sceneTarget.texture }, uTexel: { value: new Vector2(1 / bufferSize.x, 1 / bufferSize.y) } })
    const blurMaterial = pass(BLUR_FRAGMENT, { tMap: { value: null }, uStep: { value: new Vector2() } })
    const finishUniforms = {
        tScene: { value: sceneTarget.texture },
        tBloom: { value: bloomA.texture },
        uBloom: { value: 0 },
        uAberration: { value: 0 },
        uGrain: { value: 0 },
        uGlitch: { value: 0 },
        uTime: uniforms.uTime,
        uRes: { value: new Vector2(bufferSize.x, bufferSize.y) },
    }
    const finishMaterial = pass(FINISH_FRAGMENT, finishUniforms)
    const quad = new Mesh(quadGeometry, finishMaterial)
    quad.frustumCulled = false
    quadScene.add(quad)
    const drawQuad = (material, targetBuffer) => {
        quad.material = material
        renderer.setRenderTarget(targetBuffer)
        renderer.clear()
        renderer.render(quadScene, quadCamera)
    }
    function blurInto(from, to, x, y) {
        blurMaterial.uniforms.tMap.value = from.texture
        blurMaterial.uniforms.uStep.value.set(x / bloomW, y / bloomH)
        drawQuad(blurMaterial, to)
    }
    function renderFrame() {
        renderer.setRenderTarget(sceneTarget)
        renderer.clear()
        renderer.render(scene, camera)
        if (useBloom && finishUniforms.uBloom.value > 0.001) {
            drawQuad(brightMaterial, bloomA)
            // Two rounds of blur, the second wider: a soft, broad glow.
            blurInto(bloomA, bloomB, 1, 0)
            blurInto(bloomB, bloomA, 0, 1)
            blurInto(bloomA, bloomB, 2.2, 0)
            blurInto(bloomB, bloomA, 0, 2.2)
        }
        drawQuad(finishMaterial, null)
    }

    /* Camera choreography. */
    const look = new Vector3()
    function placeCamera(t) {
        // Orbit angle and radius: drifting through the storm, circling the
        // name, then square-on at exactly `distance` for the landing.
        const settle = easeInOut(smoothstep(T.settle[0], T.settle[1], t))
        const drift = smoothstep(0, T.beam + 0.6, t)
        const orbit = smoothstep(T.beam, T.hand, t)
        let angle = -0.55 + drift * 0.25 + orbit * 0.42 // -0.55 → -0.30 → +0.12
        let radius = distance * (1.75 - drift * 0.4 - orbit * 0.25) // 1.75 → 1.35 → 1.10
        let lift = 4.2 - drift * 3.2 - orbit * 0.8 // look down on the vortex, then descend
        // Out of hyperspace: from far back, punching in fast and braking hard.
        const arrival = 1 - smoothstep(0, T.arrive + 0.4, t)
        radius *= 1 + arrival ** 3 * 5
        lift += arrival ** 2 * 3
        angle *= 1 - settle
        radius = radius + (distance - radius) * settle
        lift *= 1 - settle
        camera.position.set(Math.sin(angle) * radius, lift, Math.cos(angle) * radius)
        look.set(centreA.x * (1 - settle), centreA.y * (1 - settle) * 0.6, 0)
        camera.lookAt(look)
        // The lock hits like an impact: a short, fading shake.
        const since = t - T.shock
        if (since > 0 && since < 0.7) {
            const k = Math.exp(-since * 7) * distance * 0.012
            camera.position.x += Math.sin(t * 91) * k
            camera.position.y += Math.cos(t * 77) * k
        }
        // Wide lens during the arrival, back to the exact framing after.
        const fov = FOV + arrival ** 2 * 34
        if (camera.fov !== fov) {
            camera.fov = fov
            camera.updateProjectionMatrix()
        }
        uniforms.uFocus.value = camera.position.length()
    }

    /* HUD tracking: where the big name and the beam are on screen. */
    const nameTop = (bMaxY - centreB.y) * scaleA + centreA.y
    const nameBottom = (bMinY - centreB.y) * scaleA + centreA.y
    const corner = new Vector3()
    const toScreen = (x, y) => {
        corner.set(x, y, 0).project(camera)
        return [(corner.x + 1) * 0.5 * width, (1 - corner.y) * 0.5 * height]
    }
    function project(beamX) {
        let left = Infinity
        let right = -Infinity
        let top = Infinity
        let bottom = -Infinity
        for (const x of [aMinX, aMaxX]) {
            for (const y of [nameTop, nameBottom]) {
                const [sx, sy] = toScreen(x, y)
                left = Math.min(left, sx)
                right = Math.max(right, sx)
                top = Math.min(top, sy)
                bottom = Math.max(bottom, sy)
            }
        }
        const [bx] = toScreen(beamX, centreA.y)
        return { name: { left, top, width: right - left, height: bottom - top }, beam: bx }
    }

    /* Loop. */
    let frame = 0
    let begin = 0
    let last = 0
    let t = 0
    let rate = speed
    let phase = ''
    let finished = false
    const setPhase = (name) => {
        if (phase !== name) {
            phase = name
            onPhase?.(name)
        }
    }

    function tick(now) {
        frame = requestAnimationFrame(tick)
        if (!begin) begin = now
        const dt = Math.min(0.05, last ? (now - last) / 1000 : 0)
        last = now
        t += dt * rate

        uniforms.uTime.value = t
        uniforms.uNoiseFade.value = smoothstep(T.hand, T.landing + 0.4, t)

        const beamP = clamp01((t - T.beam) / T.beamSpan)
        const beamX = aMinX - 0.4 + (aMaxX - aMinX + 0.8) * beamP
        sheet.position.set(beamX, centreA.y, 0)
        line.position.set(beamX, centreA.y, 0.01)
        beamUniforms.uOpacity.value = smoothstep(T.beam - 0.15, T.beam + 0.1, t) * (1 - smoothstep(T.beam + T.beamSpan - 0.1, T.beam + T.beamSpan + 0.25, t))

        // The light wave over the name, between the lock and the hand-off.
        const sweepP = clamp01((t - (T.shock + 0.3)) / (T.hand - T.shock - 0.25))
        uniforms.uSweep.value = sweepP > 0 && sweepP < 1 ? aMinX - 1.2 + (aMaxX - aMinX + 2.4) * sweepP : -1e4

        placeCamera(t)

        // Finishing pass: strong on the arrival and the lock, gone by the
        // landing so the hand-off to the page is exact.
        const clean = 1 - smoothstep(T.landing - 0.5, T.landing + 0.1, t)
        const arrival = 1 - smoothstep(0, T.arrive, t)
        const since = t - T.shock
        const hit = since > 0 ? Math.exp(-since * 6.5) : 0
        streakUniforms.uWarp.value = arrival
        finishUniforms.uAberration.value = (arrival * 0.022 + hit * 0.014) * clean * (colors.additive ? 1 : 0.5)
        finishUniforms.uBloom.value = (useBloom ? 0.75 + hit * 0.8 + arrival * 0.5 : 0) * clean
        finishUniforms.uGrain.value = 0.06 * clean
        // The glitch: a hard hit on the lock, plus a flicker as the stream
        // comes out of hyperspace.
        const outOfWarp = t > T.arrive * 0.75 && t < T.arrive * 0.75 + 0.12 ? 0.55 : 0
        finishUniforms.uGlitch.value = (since > 0 ? Math.exp(-since * 5) : 0) * clean + outOfWarp
        renderFrame()

        onFrame?.(t, clamp01((t - T.beam) / T.beamSpan), project(beamX))

        if (t < T.arrive * 0.8) setPhase('arriving')
        else if (t < T.beam) setPhase('scanning')
        else if (t < T.found) setPhase('isolating')
        else if (t < T.landing) setPhase('found')
        else setPhase('landing')

        if (t >= T.done && !finished) {
            finished = true
            onDone?.()
        }
    }
    frame = requestAnimationFrame(tick)

    return {
        particleCount: count,
        signalCount: textCount,
        /** Fast-forward to the landing (the story still plays, just quickly). */
        skip() {
            rate = Math.max(rate, 5)
        },
        dispose() {
            cancelAnimationFrame(frame)
            ;[noisePoints, textPoints].forEach(({ geometry, material }) => {
                geometry.dispose()
                material.dispose()
            })
            streakGeometry.dispose()
            streakMaterial.dispose()
            ;[sceneTarget, bloomA, bloomB, quadGeometry, brightMaterial, blurMaterial, finishMaterial].forEach((item) => item.dispose())
            sheetGeometry.dispose()
            lineGeometry.dispose()
            beamMaterial.dispose()
            renderer.dispose()
        },
    }
}
