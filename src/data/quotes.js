export const QUOTES = [
  'Every urge you outlast makes the next one weaker.',
  'You are not your urges. You are the one who watches them pass.',
  'Discipline is choosing what you want most over what you want now.',
  'One clean day is a victory. String them together and it becomes who you are.',
  'A slip is a data point, not a defeat. Get up, log it, continue the quest.',
  'Your brain is rewiring right now. Give it time and it will thank you.',
  'Strong people are not those without urges — they are those who wait them out.',
  'Small steps down the ladder still take you all the way to the ground.',
  'The urge is a wave. Surf it for ten minutes and it breaks.',
  'You are building a version of yourself you will be proud of.',
  'Control is a muscle. Today is another rep.',
  'Progress, not perfection. Lower the level, keep the streak.',
  'Freedom feels better than any five-minute escape.',
  'Your future self is watching. Make him proud.',
  'Energy saved is energy you can spend on your goals.',
  'The hardest stage is the one that changes you the most.',
  'Boredom and loneliness are triggers, not commands.',
  'Every level you clear is proof you can clear the next one.',
  'Relapse does not erase progress. Quitting the quest does.',
  'Respect yourself enough to walk away from what hurts you.',
]

export function quoteOfTheDay(dateKey) {
  let h = 0
  for (const ch of dateKey) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return QUOTES[h % QUOTES.length]
}

export const URGE_ACTIONS = [
  { id: 'breathe', icon: '🌬️', title: 'Box breathing', text: 'Breathe in 4s · hold 4s · out 4s · hold 4s' },
  { id: 'pushups', icon: '💪', title: '20 push-ups', text: 'Burn the energy. Your body resets fast.' },
  { id: 'leave', icon: '🚪', title: 'Leave the room', text: 'Change your location right now — go where people are.' },
  { id: 'water', icon: '💧', title: 'Drink cold water', text: 'A full glass. Slowly. Feel it.' },
  { id: 'shower', icon: '🚿', title: 'Cold shower', text: '60 seconds of cold water kills the urge.' },
  { id: 'phone', icon: '📵', title: 'Put the phone away', text: 'Different room, face down, out of reach.' },
  { id: 'call', icon: '📞', title: 'Text a friend', text: 'Talk to anyone about anything.' },
  { id: 'reasons', icon: '✍️', title: 'Read your reasons', text: 'Remember why you started this quest.' },
]
