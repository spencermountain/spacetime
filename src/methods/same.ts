import { normalize } from '../fns.ts'
import type { Spacetime, SpacetimeInput, TimeUnit } from '../types/index.ts'
//make a string, for easy comparison between dates
const print: Record<string, (s: Spacetime) => string | number> = {
  millisecond: (s: Spacetime) => {
    return s.epoch
  },
  second: (s: Spacetime) => {
    return [s.year(), s.month(), s.date(), s.hour(), s.minute(), s.second()].join('-')
  },
  minute: (s: Spacetime) => {
    return [s.year(), s.month(), s.date(), s.hour(), s.minute()].join('-')
  },
  quarterhour: (s: Spacetime) => {
    return [s.year(), s.month(), s.date(), s.hour(), Math.floor(s.minute() / 15)].join('-')
  },
  hour: (s: Spacetime) => {
    return [s.year(), s.month(), s.date(), s.hour()].join('-')
  },
  day: (s: Spacetime) => {
    return [s.year(), s.month(), s.date()].join('-')
  },
  week: (s: Spacetime) => {
    const start = s.startOf('week')
    return [start.year(), start.month(), start.date()].join('-')
  },
  fortnight: (s: Spacetime) => {
    return print.date(s.startOf('fortnight'))
  },
  month: (s: Spacetime) => {
    return [s.year(), s.month()].join('-')
  },
  quarter: (s: Spacetime) => {
    return [s.year(), s.quarter()].join('-')
  },
  year: (s: Spacetime) => {
    return s.year()
  },
  date: (s: Spacetime) => {
    return [s.year(), s.month(), s.date()].join('-')
  },
  // (a season can begin in the december of the year before)
  season: (s: Spacetime) => {
    const start = s.startOf('season')
    return [start.year(), start.month()].join('-')
  },
  decade: (s: Spacetime) => {
    return s.startOf('decade').year()
  },
  century: (s: Spacetime) => {
    return s.startOf('century').year()
  },
  millennium: (s: Spacetime) => {
    return s.startOf('millennium').year()
  }
}

const isSame = function (this: Spacetime, b: SpacetimeInput, unit: TimeUnit, tzAware = true): boolean | null {
  const a = this
  if (!unit) {
    return null
  }
  // support swapped params
  if (typeof b === 'string' && typeof unit === 'object') {
    const tmp = b
    b = unit
    unit = tmp as TimeUnit
  }
  let other = b as Spacetime
  if (b != null && typeof other.isValid !== 'function') {
    other = this.clone().set(b)
  }
  if (!a.isValid() || other == null || other.isValid == null || !other.isValid()) {
    return false
  }
  //support 'seconds' aswell as 'second', and 'quarterHour' like startOf() does
  const name = normalize(unit)

  // Compare both dates using the caller's calendar boundaries.
  const alignZone = tzAware === true && a.tz !== other.tz
  const alignWeek = (name === 'week' || name === 'fortnight') && a._weekStart !== other._weekStart
  if (alignZone || alignWeek) {
    other = other.clone()
    if (alignZone) {
      other.tz = a.tz
    }
    if (alignWeek) {
      other._weekStart = a._weekStart
    }
  }
  if (Object.hasOwn(print, name)) {
    return print[name](a) === print[name](other)
  }
  return null
}

export default { isSame }
