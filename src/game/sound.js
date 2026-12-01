// Tiny synthesized sound effects (Web Audio API — no audio files needed)
let ctx = null
function ac() {
  if (typeof window === 'undefined') return null
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  if (!ctx) ctx = new AC()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function tone(freq, start, dur, { type = 'triangle', gain = 0.16, slide } = {}) {
  const a = ac()
  if (!a) return
  const t0 = a.currentTime + start
  const o = a.createOscillator()
  const g = a.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t0)
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  o.connect(g).connect(a.destination)
  o.start(t0)
  o.stop(t0 + dur + 0.05)
}

export const sfx = {
  levelUp() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5]
    notes.forEach((f, i) => tone(f, i * 0.11, 0.5, { gain: 0.14 }))
    notes.forEach((f, i) => tone(f * 2, i * 0.11 + 0.02, 0.35, { type: 'sine', gain: 0.05 }))
    tone(1046.5, 0.6, 1.1, { type: 'sine', gain: 0.12 })
    tone(1568, 0.62, 1.0, { type: 'sine', gain: 0.07 })
  },
  badge() {
    ;[880, 1174.66, 1567.98].forEach((f, i) => tone(f, i * 0.08, 0.45, { type: 'sine', gain: 0.12 }))
  },
  success() {
    tone(587.33, 0, 0.25, { gain: 0.12 })
    tone(880, 0.12, 0.4, { gain: 0.12 })
  },
  tick() {
    tone(1200, 0, 0.08, { type: 'square', gain: 0.03 })
  },
  soft() {
    tone(440, 0, 0.6, { type: 'sine', gain: 0.08 })
    tone(554.37, 0.15, 0.7, { type: 'sine', gain: 0.07 })
  },
  breathIn() {
    tone(220, 0, 3.8, { type: 'sine', gain: 0.04, slide: 330 })
  },
  breathOut() {
    tone(330, 0, 3.8, { type: 'sine', gain: 0.04, slide: 220 })
  },
}

export function speak(text) {
  if (!('speechSynthesis' in window)) return false
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.rate = 0.92
  u.pitch = 0.95
  window.speechSynthesis.speak(u)
  return true
}
export function stopSpeaking() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel()
}
