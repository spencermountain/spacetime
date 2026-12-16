import seasons from '../data/seasons.ts'
import quarters from '../data/quarters.ts'
import ms from '../data/milliseconds.ts'
import quickOffset from '../timezone/quick.ts'
import ceil from './ceil.ts'
import walkTo from './set/walk.ts'
import { normalize } from '../fns.ts'
import type { Spacetime, TimeUnit } from '../types/index.ts'

// a fall-back can repeat midnight, like 1am -> 12am in the Azores
// - the day begins at the first one, an offset-change earlier
const firstMidnight = (s: Spacetime): Spacetime => {
  const dayBefore = s.clone()
  dayBefore.epoch -= ms.day
  const shift = quickOffset(dayBefore) - quickOffset(s)
  if (shift > 0) {
    const earlier = s.clone()
    earlier.epoch -= Math.round(shift * ms.hour)
    if (earlier.date() === s.date() && earlier.hour() === s.hour() && earlier.minute() === s.minute()) {
      return earlier
    }
  }
  return s
}

const startsAtMidnight = new Set(['day', 'week', 'month', 'quarter', 'season', 'year'])

const units: Record<string, (s: Spacetime) => Spacetime> = {
  second: (s: Spacetime) => {
    walkTo(s, {
      millisecond: 0
    })
    return s
  },
  minute: (s: Spacetime) => {
    walkTo(s, {
      second: 0,
      millisecond: 0
    })
    return s
  },
  quarterhour: (s: Spacetime) => {
    const minute = s.minutes()
    if (minute >= 45) {
      s = s.minutes(45)
    } else if (minute >= 30) {
      s = s.minutes(30)
    } else if (minute >= 15) {
      s = s.minutes(15)
    } else {
      s = s.minutes(0)
    }
    walkTo(s, {
      second: 0,
      millisecond: 0
    })
    return s
  },
  hour: (s: Spacetime) => {
    walkTo(s, {
      minute: 0,
      second: 0,
      millisecond: 0
    })
    return s
  },
  day: (s: Spacetime) => {
    walkTo(s, {
      hour: 0,
      minute: 0,
      second: 0,
      millisecond: 0
    })
    return firstMidnight(s)
  },
  week: (s: Spacetime) => {
    const original = s.clone()
    s = s.day(s._weekStart) //monday
    if (s.isAfter(original)) {
      s = s.subtract(1, 'week')
    }
    walkTo(s, {
      hour: 0,
      minute: 0,
      second: 0,
      millisecond: 0
    })
    return firstMidnight(s)
  },
  month: (s: Spacetime) => {
    walkTo(s, {
      date: 1,
      hour: 0,
      minute: 0,
      second: 0,
      millisecond: 0
    })
    return firstMidnight(s)
  },
  quarter: (s: Spacetime) => {
    const q = s.quarter()
    if (quarters[q]) {
      walkTo(s, {
        month: quarters[q][0],
        date: quarters[q][1],
        hour: 0,
        minute: 0,
        second: 0,
        millisecond: 0
      })
    }
    return firstMidnight(s)
  },
  season: (s: Spacetime) => {
    const current = s.season()
    let hem = 'north'
    if (s.hemisphere() === 'South') {
      hem = 'south'
    }
    for (let i = 0; i < seasons[hem].length; i++) {
      if (seasons[hem][i][0] === current) {
        //the season that starts in december goes between years
        //(winter in the north, summer in the south)
        let year = s.year()
        if (seasons[hem][i][1] === 11 && s.month() < 3) {
          year -= 1
        }
        walkTo(s, {
          year,
          month: seasons[hem][i][1],
          date: seasons[hem][i][2],
          hour: 0,
          minute: 0,
          second: 0,
          millisecond: 0
        })
        return firstMidnight(s)
      }
    }
    return s
  },
  year: (s: Spacetime) => {
    walkTo(s, {
      month: 0,
      date: 1,
      hour: 0,
      minute: 0,
      second: 0,
      millisecond: 0
    })
    return firstMidnight(s)
  },
  decade: (s: Spacetime) => {
    s = s.startOf('year')
    const year = s.year()
    const decade = Math.floor(year / 10) * 10
    s = s.year(decade)
    return s
  },
  century: (s: Spacetime) => {
    s = s.startOf('year')
    const year = s.year()
    // near 0AD goes '-1 | +1'
    const decade = Math.trunc(year / 100) * 100
    s = s.year(decade)
    return s
  },
  date: (s: Spacetime) => {
    walkTo(s, {
      hour: 0,
      minute: 0,
      second: 0,
      millisecond: 0
    })
    return firstMidnight(s)
  }
}

const startOf = (a: Spacetime, unit: TimeUnit): Spacetime => {
  let s = a.clone()
  if (!s.isValid()) {
    return s
  }
  const name: string = normalize(unit)
  if (Object.prototype.hasOwnProperty.call(units, name)) {
    return units[name](s)
  }
  if (name === 'summer' || name === 'winter') {
    s = s.season(name)
    return units.season(s)
  }
  return s
}

//piggy-backs off startOf
const endOf = (a: Spacetime, unit: TimeUnit): Spacetime => {
  let s = a.clone()
  if (!s.isValid()) {
    return s
  }
  unit = normalize(unit)
  if (Object.prototype.hasOwnProperty.call(units, unit)) {
    // go to beginning, go to next one, step back 1ms
    s = units[unit](s) // startof
    if (unit === 'hour') {
      // a half-hour dst change (lord howe) makes an hour last 30 or 90 minutes
      // - ceil() finds where the next one begins
      s = ceil(s.add(1, 'millisecond'), unit)
    } else {
      s = s.add(1, unit)
    }
    if (unit === 'date') {
      // A skipped midnight may have moved the previous day's start to 1am.
      s = units.date(s)
    } else if (startsAtMidnight.has(unit)) {
      // the next one may begin at a repeated midnight
      s = firstMidnight(s)
    }
    s = s.subtract(1, 'millisecond')
    return s
  }
  return s
}
// the start and end of a unit together, sharing the walk to the start
// (the same results as startOf and endOf, for around half the work)
const bounds = (a: Spacetime, unit: TimeUnit): [Spacetime, Spacetime] => {
  const name: string = normalize(unit)
  if (!a.isValid() || !Object.prototype.hasOwnProperty.call(units, name)) {
    return [startOf(a, unit), endOf(a, unit)]
  }
  const start = units[name](a.clone())
  // (a half-hour dst change makes an hour last 30 or 90 minutes, as in endOf)
  let end = name === 'hour' ? ceil(start.add(1, 'millisecond'), name) : start.add(1, name as TimeUnit)
  if (name === 'date') {
    // A skipped midnight may have moved the previous day's start to 1am.
    end = units.date(end)
  } else if (startsAtMidnight.has(name)) {
    // the next one may begin at a repeated midnight
    end = firstMidnight(end)
  }
  end.epoch -= 1
  return [start, end]
}
export { startOf, endOf, bounds }
