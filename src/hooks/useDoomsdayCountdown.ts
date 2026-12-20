import { useEffect, useMemo, useState } from 'react'

export interface DoomsdayParts {
  months: number
  days: number
  hours: number
  minutes: number
  seconds: number
  done: boolean
}

const ZERO: DoomsdayParts = { months: 0, days: 0, hours: 0, minutes: 0, seconds: 0, done: true }

/** Adds calendar months without rolling into the next month (31 Jan + 1 month → 28/29 Feb). */
const addMonths = (date: Date, months: number): Date => {
  const next = new Date(date.getTime())
  const day = next.getDate()
  next.setDate(1)
  next.setMonth(next.getMonth() + months)
  const daysInTargetMonth = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()
  next.setDate(Math.min(day, daysInTargetMonth))
  return next
}

/**
 * Calendar-aware breakdown of the time between `now` and `target`:
 * whole months first, then days / hours / minutes / seconds.
 */
export const getDoomsdayParts = (targetMs: number, nowMs: number = Date.now()): DoomsdayParts => {
  if (!Number.isFinite(targetMs) || targetMs <= nowMs) return ZERO

  const now = new Date(nowMs)
  const target = new Date(targetMs)

  let months =
    (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth())
  let anchor = addMonths(now, months)

  // Partial month → borrow one month so the remainder is never negative
  if (anchor.getTime() > targetMs) {
    months -= 1
    anchor = addMonths(now, months)
  }
  if (months < 0) months = 0

  const diff = targetMs - anchor.getTime()

  return {
    months,
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1000),
    done: false,
  }
}

/**
 * Ticks once a second until `targetDate` (any value accepted by `new Date()`).
 * Each tick is aligned to the next whole second, so the seconds digit flips
 * exactly on the boundary and never skips a value (a plain 1s interval drifts).
 * Stops scheduling when the countdown is done and always cleans up on unmount.
 */
export const useDoomsdayCountdown = (targetDate: string): DoomsdayParts => {
  const targetMs = useMemo(() => new Date(targetDate).getTime(), [targetDate])
  const [parts, setParts] = useState(() => getDoomsdayParts(targetMs))

  useEffect(() => {
    let timeoutId: number | undefined
    let cancelled = false

    const scheduleNextTick = () => {
      const now = Date.now()
      // +12ms lands just past the boundary rather than exactly on it
      timeoutId = window.setTimeout(tick, 1000 - (now % 1000) + 12)
    }

    const tick = () => {
      if (cancelled) return
      const next = getDoomsdayParts(targetMs)
      setParts(next)
      if (!next.done) scheduleNextTick()
    }

    setParts(getDoomsdayParts(targetMs))
    scheduleNextTick()

    return () => {
      cancelled = true
      if (timeoutId !== undefined) window.clearTimeout(timeoutId)
    }
  }, [targetMs])

  return parts
}
