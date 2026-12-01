export function dateKey(d = new Date()) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function parseKey(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function shiftDays(key, n) {
  const dt = parseKey(key)
  dt.setDate(dt.getDate() + n)
  return dateKey(dt)
}

// Monday of the week containing `key`
export function weekStart(key) {
  const dt = parseKey(key)
  const dow = (dt.getDay() + 6) % 7
  dt.setDate(dt.getDate() - dow)
  return dateKey(dt)
}

export function weekDays(weekKey) {
  return Array.from({ length: 7 }, (_, i) => shiftDays(weekKey, i))
}

export function daysBetween(a, b) {
  return Math.round((parseKey(b) - parseKey(a)) / 86400000)
}

export function shortDate(key) {
  return parseKey(key).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function seeded(seedStr) {
  let h = 1779033703 ^ seedStr.length
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    h ^= h >>> 16
    return (h >>> 0) / 4294967296
  }
}

export function hashPin(pin) {
  let h = 5381
  for (const ch of `cq:${pin}`) h = ((h << 5) + h + ch.charCodeAt(0)) >>> 0
  return h.toString(36)
}
