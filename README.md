# Control Quest

A mobile-first recovery game built with React + Vite + Tailwind CSS v4. All progress is stored privately in the browser (localStorage) — no backend.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Features

- **6-stage climb** (Dark Zone → Clean Mode) on an animated mountain map, with an **avatar that evolves** at every stage.
- **Nightly check-in** → success / hold / slip. Earned levels are never lost.
- **Relapse handling**: calm recovery screen, trigger picker, 48-hour plan, and a choice between *holding position* or a *strategic one-level step back*.
- **Urge SOS mode** (full screen): 60s animated breathing, physical challenges with rep counter, motivational text + spoken audio (Web Speech), optional call/text to an accountability partner, then “Did you control the urge?”.
- **Daily quests + Weekly Boss Challenges** (auto-tracked or honor-based) with XP and boss badges.
- **Statistics**: streak curve, weekly porn-intensity chart, urges felt vs controlled, weekly/monthly reports with comparisons.
- **Reflection journal** with PIN-locked private entries.
- **Achievement Hall**: 27 SVG badges across 5 rarities with progress tracking, animated sheen, sparkles and orbit rings.
- **Smart reminders**: morning message, evening check-in, streak protection, and danger-hour alerts learned from your SOS usage (in-app toasts + optional system notifications while the app is open).
- **Clean Mode Hard Lock**: stricter rules and strong warnings at the summit.
- **Export**: styled PDF report (jsPDF, lazy-loaded) and raw JSON backup.
- **Wisdom Tips** on dopamine, urges and brain rewiring; synthesized sound effects (Web Audio).

## Stage rules

| Stage | Content allowed | Clean days to unlock next |
|---|---|---|
| 1 · Dark Zone | anything (goal: no masturbation) | 2 |
| 2 · Resistance | hardcore, no masturbation | 5 |
| 3 · Soft Transition | softcore or lower | 7 |
| 4 · Controlled | lingerie / bikini or lower | 10 |
| 5 · Tease Master | mild tease or lower | 14 |
| Final · Clean Mode | nothing | maintain |

## Structure

```
src/
  data/        levels, badges, bosses, quests, quotes, wisdom (game content — edit to tune)
  game/        useGame (state & rules), stats, pdf, sound, reminders, dates
  components/  BadgeIcon, Avatar, SosMode, RelapseScreen, CheckInSheet, EventModal, ui
  screens/     Onboarding, Home, Quests, Journey, Stats, Me, Hall, Journal, Wisdom
```

In dev mode, **Me → “Dev: skip to next day”** lets you test progression quickly.
