/*
 * UI sound: tiny synthesised blips (no audio files). Off by default; the
 * header button turns it on, and the choice is remembered in this browser.
 *
 *   tick   pointer onto a link or button
 *   click  a press
 *   open   a dialog opens (case file, terminal, palette)
 *   close  a dialog closes
 */

const KEY = 'portfolio:sound'
const listeners = new Set()
let ctx = null
let master = null
let enabled = false

try {
    enabled = window.localStorage.getItem(KEY) === 'on'
} catch {
    enabled = false
}

function audio() {
    if (!ctx) {
        const Context = window.AudioContext || window.webkitAudioContext
        if (!Context) return null
        ctx = new Context()
        master = ctx.createGain()
        master.gain.value = 0.5
        master.connect(ctx.destination)
    }
    if (ctx.state === 'suspended') ctx.resume()
    return ctx
}

function tone({ from, to = from, duration, type = 'sine', gain = 0.05, delay = 0 }) {
    const ac = audio()
    if (!ac) return
    const start = ac.currentTime + delay
    const osc = ac.createOscillator()
    const amp = ac.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(from, start)
    osc.frequency.exponentialRampToValueAtTime(to, start + duration)
    amp.gain.setValueAtTime(0.0001, start)
    amp.gain.exponentialRampToValueAtTime(gain, start + 0.006)
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    osc.connect(amp).connect(master)
    osc.start(start)
    osc.stop(start + duration + 0.02)
}

function noise({ duration, from, to, gain = 0.05 }) {
    const ac = audio()
    if (!ac) return
    const length = Math.ceil(ac.sampleRate * duration)
    const buffer = ac.createBuffer(1, length, ac.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1
    const source = ac.createBufferSource()
    source.buffer = buffer
    const filter = ac.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.value = 1.4
    const now = ac.currentTime
    filter.frequency.setValueAtTime(from, now)
    filter.frequency.exponentialRampToValueAtTime(to, now + duration)
    const amp = ac.createGain()
    amp.gain.setValueAtTime(0.0001, now)
    amp.gain.exponentialRampToValueAtTime(gain, now + duration * 0.3)
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    source.connect(filter).connect(amp).connect(master)
    source.start(now)
}

const sounds = {
    tick: () => tone({ from: 2400, to: 2000, duration: 0.025, gain: 0.018 }),
    click: () => {
        tone({ from: 660, to: 990, duration: 0.07, type: 'triangle', gain: 0.05 })
    },
    open: () => {
        noise({ duration: 0.32, from: 400, to: 2600, gain: 0.05 })
        tone({ from: 520, to: 1040, duration: 0.16, type: 'triangle', gain: 0.035, delay: 0.08 })
    },
    close: () => {
        noise({ duration: 0.22, from: 2200, to: 500, gain: 0.035 })
    },
}

export function play(name) {
    if (!enabled) return
    try {
        sounds[name]?.()
    } catch {
        // Audio is a nicety; never let it break the page.
    }
}

export const isSoundOn = () => enabled

export function setSound(on) {
    enabled = on
    try {
        window.localStorage.setItem(KEY, on ? 'on' : 'off')
    } catch {
        // Not remembered, still applied.
    }
    if (on) {
        audio()
        tone({ from: 880, to: 1320, duration: 0.09, type: 'triangle', gain: 0.05 })
        tone({ from: 1320, to: 1760, duration: 0.1, type: 'triangle', gain: 0.04, delay: 0.08 })
    }
    listeners.forEach((listener) => listener())
}

export function subscribeSound(listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
}
