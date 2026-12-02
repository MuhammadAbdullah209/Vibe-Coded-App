import { useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, X } from 'lucide-react'

export function Meter({ label, value, icon: Icon, from, to, suffix = '%', invert = false }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5 font-medium text-slate-300">
          {Icon && <Icon size={14} className="text-slate-400" />}
          {label}
        </span>
        <span className="font-display text-[11px] font-bold" style={{ color: invert ? from : to }}>
          {value}
          {suffix}
        </span>
      </div>
      <div className="h-3 overflow-hidden rounded-full border border-white/10 bg-black/40 p-[2px]">
        <div
          className="shimmer h-full rounded-full transition-[width] duration-1000 ease-out"
          style={{
            width: `${Math.max(value, 2)}%`,
            background: `linear-gradient(90deg, ${from}, ${to})`,
            boxShadow: `0 0 12px ${to}aa`,
          }}
        />
      </div>
    </div>
  )
}

export function ProgressBar({ pct, color = '#38bdf8', color2 = '#a855f7', height = 8 }) {
  return (
    <div className="overflow-hidden rounded-full bg-white/5" style={{ height }}>
      <div
        className="h-full rounded-full transition-[width] duration-700 ease-out"
        style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}, ${color2})`, boxShadow: `0 0 10px ${color2}` }}
      />
    </div>
  )
}

export function Sheet({ open, onClose, children, title, accent = '#a855f7', dismissable = true }) {
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  if (!open) return null
  // Portal to <body> so the sheet escapes any transformed/animated ancestor's stacking context.
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div className="anim-fade-in absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={dismissable ? onClose : undefined} />
      <div
        className="anim-sheet relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl border-t border-white/10 bg-[#0b1030] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:rounded-3xl sm:border no-scrollbar"
        style={{ boxShadow: `0 -10px 60px -10px ${accent}66` }}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between bg-[#0b1030]/95 px-5 pb-2 pt-4 backdrop-blur">
          <div className="mx-auto h-1 w-10 rounded-full bg-white/20 sm:hidden" />
        </div>
        {(title || dismissable) && (
          <div className="flex items-center justify-between px-5 pb-2">
            <h2 className="font-display text-lg font-bold tracking-wide text-white">{title}</h2>
            {dismissable && (
              <button onClick={onClose} className="rounded-full bg-white/5 p-2 text-slate-400 hover:bg-white/10 hover:text-white">
                <X size={18} />
              </button>
            )}
          </div>
        )}
        <div className="px-5">{children}</div>
      </div>
    </div>,
    document.body,
  )
}

export function SectionTitle({ children, right }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h3 className="font-display text-xs font-bold uppercase tracking-[0.2em] text-slate-400">{children}</h3>
      {right}
    </div>
  )
}

export function Toasts({ items, onDismiss }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[80] mx-auto flex max-w-md flex-col gap-2 px-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
      {items.map((t) => (
        <button
          key={t.id}
          onClick={() => onDismiss(t.id)}
          className="anim-fade-up glass neon-border pointer-events-auto flex items-start gap-3 rounded-2xl p-3.5 text-left shadow-2xl"
        >
          <span className="text-2xl">{t.icon}</span>
          <span className="flex-1">
            <span className="block text-sm font-semibold text-white">{t.title}</span>
            <span className="block text-xs text-slate-400">{t.body}</span>
          </span>
          <X size={14} className="mt-1 text-slate-500" />
        </button>
      ))}
    </div>
  )
}

export function Toggle({ on, onChange, label, sub }) {
  return (
    <button onClick={() => onChange(!on)} className="flex w-full items-center gap-3 p-4 text-left hover:bg-white/[0.03]">
      <span className="flex-1">
        <span className="block text-sm text-slate-200">{label}</span>
        {sub && <span className="block text-xs text-slate-500">{sub}</span>}
      </span>
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition ${on ? 'bg-cyan-500' : 'bg-white/10'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
      </span>
    </button>
  )
}

export function BackHeader({ title, onBack, right }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <button onClick={onBack} className="rounded-full bg-white/5 p-2 text-slate-300 hover:bg-white/10" aria-label="Back">
        <ChevronLeft size={20} />
      </button>
      <h1 className="flex-1 font-display text-2xl font-black text-white">{title}</h1>
      {right}
    </div>
  )
}

const CONFETTI_COLORS = ['#22d3ee', '#a855f7', '#fbbf24', '#f472b6', '#4ade80', '#ffffff']
export function Confetti({ count = 70 }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.8,
        dur: 2.4 + Math.random() * 2,
        dx: (Math.random() - 0.5) * 200,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        round: Math.random() > 0.6,
      })),
    [count],
  )
  return (
    <>
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            background: p.color,
            animationDuration: `${p.dur}s`,
            animationDelay: `${p.delay}s`,
            borderRadius: p.round ? '50%' : '2px',
            '--dx': `${p.dx}px`,
          }}
        />
      ))}
    </>
  )
}
