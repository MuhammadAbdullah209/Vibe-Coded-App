import { useEffect, useRef } from 'react'
import { quoteOfTheDay } from '../data/quotes'
import { watchWindow, watchStreak } from './watches'

const toMin = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}
const WINDOW = 120 // minutes a reminder stays "due" after its time

export function notificationsSupported() {
  return typeof window !== 'undefined' && 'Notification' in window
}

export async function requestNotificationPermission() {
  if (!notificationsSupported()) return 'unsupported'
  if (Notification.permission === 'granted') return 'granted'
  return Notification.requestPermission()
}

function systemNotify(title, body) {
  try {
    new Notification(title, { body, icon: '/favicon.svg', tag: title })
  } catch {
    /* some mobile browsers only allow notifications via a service worker */
  }
}

// Checks every 30s which reminders are due and fires each at most once per day.
// System notifications need permission + the app open in a tab (no backend push).
export function useReminders(game, toast) {
  const { state, today, checkedToday, dangerHour, actions } = game
  const ref = useRef({})
  ref.current = { state, today, checkedToday, dangerHour, actions, toast }

  useEffect(() => {
    if (!state.started) return
    const run = () => {
      const { state: s, today: t, checkedToday: checked, dangerHour: dh, actions: a, toast: show } = ref.current
      const now = new Date()
      const mins = now.getHours() * 60 + now.getMinutes()
      const r = s.reminders
      const due = (type, at) => mins >= at && mins < at + WINDOW && s.reminderLog[type] !== t

      const list = []
      if (due('morning', toMin(r.morning))) {
        list.push({ type: 'morning', icon: '🌅', title: `Good morning, ${s.name || 'Hero'}`, body: quoteOfTheDay(t) })
      }
      if (!checked && due('evening', toMin(r.evening))) {
        list.push({ type: 'evening', icon: '🌙', title: 'Nightly check-in time', body: 'Two quick questions to update your level and streak.' })
      }
      if (r.streak && s.streak >= 2 && !checked && due('streak', toMin(r.evening) - 90)) {
        list.push({ type: 'streak', icon: '🔥', title: `Don’t break your ${s.streak}-day streak`, body: 'The evening is the danger zone. Plan your night now.' })
      }
      // Day Watches: nudge before each window closes if it hasn't been logged
      for (const [type, at, label] of [['morning', toMin('12:30'), 'Morning'], ['evening', toMin(r.evening) - 30, 'Evening']]) {
        const win = watchWindow(type, t, now)
        const log = s.watchLog?.[type] ?? {}
        if (win.open && !log[win.date] && due(`watch-${type}`, at)) {
          const st = watchStreak(log, win.date)
          list.push({
            type: `watch-${type}`,
            icon: type === 'morning' ? '🌅' : '🌙',
            title: st > 0 ? `Protect your ${st}-day ${label} streak` : `${label} Watch is open`,
            body: `Log your ${label} Watch before it closes — every part of the day counts.`,
          })
        }
      }
      if (r.danger && dh !== null && due('danger', dh * 60 - 30)) {
        list.push({ type: 'danger', icon: '⚠️', title: 'Danger hour approaching', body: 'Your urges often hit around now. Get active or social — SOS is one tap away.' })
      }

      for (const n of list) {
        a.markReminder(n.type, t)
        show(n)
        if (r.enabled && notificationsSupported() && Notification.permission === 'granted') systemNotify(n.title, n.body)
      }
    }
    run()
    const id = setInterval(run, 30000)
    return () => clearInterval(id)
  }, [state.started])
}
