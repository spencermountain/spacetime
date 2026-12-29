import ms from '../../data/milliseconds.ts'
import { getUnit, type UnitKey } from '../../fns.ts'
import type { Spacetime, DateParts } from '../../types/index.ts'

// the Date getters we step towards, eg 'getUTCHours'
type DateGetter = 'getUTCFullYear' | 'getUTCMonth' | 'getUTCDate' | 'getUTCHours' | 'getUTCMinutes'

// Longest calendar span for each unit, before timezone changes.
const span = {
  year: 366 * ms.day,
  month: 31 * ms.day,
  day: ms.day,
  hour: ms.hour,
  minute: ms.minute
}

const walk = (s: Spacetime, n: number, fn: DateGetter, unit: keyof typeof span, previous: DateGetter | null): void => {
  const start = s.d
  const current = start[fn]()
  if (current === n) {
    return
  }
  const startUnit = previous === null ? null : start[previous]()
  const original = s.epoch
  const diff = n - current
  // Estimate months using the shortest month, then adjust by whole days.
  const estimate = unit === 'month' ? 28 * ms.day : ms[unit]
  s.epoch += estimate * diff
  if (unit === 'day' && Math.abs(diff) > 28 && n < 28) {
    s.epoch += ms.hour
  }
  // Undo estimates that crossed the enclosing calendar boundary.
  if (previous !== null && startUnit !== s.d[previous]()) {
    s.epoch = original
  }
  const remaining = s.d[fn]() - n
  if (remaining === 0) {
    return
  }
  // Allow one extra unit for overshoot and an hour for a repeated DST hour.
  const step = unit === 'month' ? ms.day : ms[unit] / 2
  const distance = (Math.ceil(Math.abs(remaining)) + 1) * span[unit] + ms.hour
  let steps = Math.ceil(distance / step)
  if (!Number.isSafeInteger(steps)) {
    s.epoch = null
    return
  }
  for (; s.d[fn]() < n; steps--) {
    if (steps <= 0) {
      s.epoch = null
      return
    }
    s.epoch += step
    // Nuuk skips 11pm. Stay just before the gap.
    if (previous !== null && startUnit !== s.d[previous]()) {
      s.epoch -= step
      break
    }
  }
  for (; s.d[fn]() > n; steps--) {
    if (steps <= 0) {
      s.epoch = null
      return
    }
    s.epoch -= step
    // Santiago skips midnight. Count from before the gap so 00:00 lands on 01:00.
    if (previous !== null && startUnit !== s.d[previous]()) {
      const before = s.d.getTime()
      s.epoch += step
      const target = s.d
      ;(target as unknown as Record<string, (n: number) => number>)[fn.replace('get', 'set')](n)
      const landed = s.epoch
      s.epoch += target.getTime() - before - step
      // Chatham jumps from 2:45 to 3:45, so 3am begins right after the gap.
      if (startUnit !== s.d[previous]()) {
        s.epoch = landed
      }
      break
    }
  }
  if (previous !== null && startUnit !== s.d[previous]()) {
    s.epoch = original
  }
}

interface Walker {
  valid: (n: number) => boolean
  walkTo: (s: Spacetime, n: number) => void
}
const units: Record<UnitKey, Walker> = {
  year: {
    valid: (n: number) => n >= -4000 && n <= 9999,
    walkTo: (s: Spacetime, n: number) => walk(s, n, 'getUTCFullYear', 'year', null)
  },
  month: {
    valid: (n: number) => n >= 0 && n <= 11,
    walkTo: (s: Spacetime, n: number) => walk(s, n, 'getUTCMonth', 'month', 'getUTCFullYear')
  },
  date: {
    valid: (n: number) => n > 0 && n <= 31,
    walkTo: (s: Spacetime, n: number) => walk(s, n, 'getUTCDate', 'day', 'getUTCMonth')
  },
  hour: {
    valid: (n: number) => n >= 0 && n < 24,
    walkTo: (s: Spacetime, n: number) => walk(s, n, 'getUTCHours', 'hour', 'getUTCDate')
  },
  minute: {
    valid: (n: number) => n >= 0 && n < 60,
    walkTo: (s: Spacetime, n: number) => walk(s, n, 'getUTCMinutes', 'minute', 'getUTCHours')
  },
  second: {
    valid: (n: number) => n >= 0 && n < 60,
    walkTo: (s: Spacetime, n: number) => {
      //do this one directly
      s.epoch = s.seconds(n).epoch
    }
  },
  millisecond: {
    valid: (n: number) => n >= 0 && n < 1000,
    walkTo: (s: Spacetime, n: number) => {
      //do this one directly
      s.epoch = s.milliseconds(n).epoch
    }
  }
}

const walkTo = (s: Spacetime, wants: DateParts): void => {
  const keys = Object.keys(units) as UnitKey[]
  const old = s.clone()
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i]
    let n: number | string = wants[k]
    if (n === undefined) {
      n = getUnit(old, k)
    }
    if (typeof n === 'string') {
      n = parseInt(n, 10)
    }
    //make-sure it's valid
    if (!Number.isFinite(n) || !units[k].valid(n)) {
      s.epoch = null
      if (s.silent === false) {
        console.warn('invalid ' + k + ': ' + n) // eslint-disable-line no-console
      }
      return
    }
    units[k].walkTo(s, n)
    if (!Number.isFinite(s.epoch)) {
      s.epoch = null
      return
    }
  }
  return
}

export default walkTo
