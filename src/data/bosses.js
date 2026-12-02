import { contentById, LEVELS } from './levels'
import { seeded } from '../game/dates'

// Weekly Boss Challenges. `auto` bosses are measured from your data;
// `manual` bosses are honor-based: tick once per day you achieved it.
export const BOSSES = [
  {
    id: 'soft-siege',
    name: 'The Softcore Siege',
    text: 'Stay on Softcore or lower (no masturbation) for 7 days',
    icon: '🏰',
    color: '#f97316',
    target: 7,
    xp: 300,
    levels: [1, 2],
    progress: (c) => c.week.filter((h) => !h.masturbated && contentById(h.content).intensity <= 3).length,
  },
  {
    id: 'night-watch',
    name: 'The Night Watch',
    text: 'Zero porn after 8 PM — tick each night you hold it (7 nights)',
    icon: '🌙',
    color: '#818cf8',
    target: 7,
    xp: 300,
    manual: true,
    levels: [0, 1, 2, 3, 4],
  },
  {
    id: 'sos-master',
    name: 'Urge Hydra',
    text: 'Complete 5 SOS sessions successfully',
    icon: '🐉',
    color: '#ec4899',
    target: 5,
    xp: 250,
    levels: [0, 1, 2, 3, 4, 5],
    progress: (c) => c.urgesWon,
  },
  {
    id: 'iron-week',
    name: 'The Iron Golem',
    text: '7 masturbation-free check-ins this week',
    icon: '🗿',
    color: '#94a3b8',
    target: 7,
    xp: 350,
    levels: [0, 1, 2, 3, 4, 5],
    progress: (c) => c.week.filter((h) => !h.masturbated).length,
  },
  {
    id: 'quest-storm',
    name: 'Quest Storm',
    text: 'Complete 20 daily quests this week',
    icon: '⛈️',
    color: '#22d3ee',
    target: 20,
    xp: 250,
    levels: [0, 1, 2, 3, 4, 5],
    progress: (c) => c.questsDone,
  },
  {
    id: 'scribe',
    name: 'The Silent Scribe',
    text: 'Write 5 reflection journal entries',
    icon: '📜',
    color: '#fbbf24',
    target: 5,
    xp: 200,
    levels: [0, 1, 2, 3, 4, 5],
    progress: (c) => c.journalCount,
  },
  {
    id: 'descent',
    name: 'The Descent',
    text: 'Play below your stage’s content limit on 3 days',
    icon: '⛰️',
    color: '#4ade80',
    target: 3,
    xp: 250,
    levels: [1, 2, 3, 4],
    progress: (c) =>
      c.week.filter((h) => !h.masturbated && contentById(h.content).intensity < LEVELS[h.level].maxIntensity).length,
  },
  {
    id: 'pure-week',
    name: 'The Crystal Titan',
    text: '7 fully clean days (no porn, no masturbation)',
    icon: '💎',
    color: '#67e8f9',
    target: 7,
    xp: 400,
    levels: [3, 4, 5],
    progress: (c) => c.week.filter((h) => !h.masturbated && h.content === 'none').length,
  },
  {
    id: 'phone-exile',
    name: 'Phone Exile',
    text: 'Keep your phone out of the bedroom for 5 nights',
    icon: '📵',
    color: '#a78bfa',
    target: 5,
    xp: 200,
    manual: true,
    levels: [0, 1, 2, 3, 4, 5],
  },
]

BOSSES.push(
  {
    id: 'dawn-patrol',
    name: 'Dawn Patrol',
    text: 'Hold your Morning Watch on 5 days this week',
    icon: '🌅',
    color: '#fbbf24',
    target: 5,
    xp: 250,
    levels: [0, 1, 2, 3, 4, 5],
    progress: (c) => c.morningHeld,
  },
  {
    id: 'night-fortress',
    name: 'Night Fortress',
    text: 'Hold your Evening Watch on 5 days this week',
    icon: '🏯',
    color: '#818cf8',
    target: 5,
    xp: 300,
    levels: [0, 1, 2, 3, 4, 5],
    progress: (c) => c.eveningHeld,
  },
)

export const bossById = (id) => BOSSES.find((b) => b.id === id)

export function pickBosses(weekKey, level) {
  const rand = seeded(`boss-${weekKey}-${level}`)
  const pool = BOSSES.filter((b) => b.levels.includes(level))
  const a = [...pool]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a.slice(0, 3).map((b) => b.id)
}
