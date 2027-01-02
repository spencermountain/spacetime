// javascript setX methods like setDate() can't be used because of the local bias
//these methods wrap around them.
import ms from '../../data/milliseconds.ts'
import { mapping } from '../../data/months.ts'
import walkTo from './walk.ts'
import { isLeapYear, getUnit, setUnit, type UnitKey } from '../../fns.ts'
import { getMonthLength } from './_model.ts'
import type { Spacetime, TimeUnit } from '../../types/index.ts'

// setters return the new epoch for `s`, rather than a new instance
const validate = (n: number | string): number => {
  //handle number as a string
  if (typeof n === 'string') {
    n = parseInt(n, 10)
  }
  return n
}

const order: UnitKey[] = ['year', 'month', 'date', 'hour', 'minute', 'second', 'millisecond']

//reduce hostile micro-changes when moving dates by millisecond
const confirm = (s: Spacetime, tmp: Spacetime, unit: TimeUnit): Spacetime => {
  const n = order.indexOf(unit as UnitKey)
  const arr = order.slice(n, order.length)
  for (let i = 0; i < arr.length; i++) {
    const want = getUnit(tmp, arr[i])
    // setters return a new instance, so copy its epoch back onto `s`
    s.epoch = setUnit(s, arr[i], want).epoch
  }
  return s
}

// allow specifying setter direction
const fwdBkwd = function (s: Spacetime, old: Spacetime, goFwd: boolean | undefined, unit: TimeUnit): Spacetime {
  if (s.epoch === null) {
    return s
  }
  if (goFwd === true && s.isBefore(old)) {
    s = s.add(1, unit)
  } else if (goFwd === false && s.isAfter(old)) {
    s = s.minus(1, unit)
  }
  return s
}

const milliseconds = function (s: Spacetime, n: number | string): number {
  n = validate(n)
  const current = s.millisecond()
  const diff = current - n //milliseconds to shift by
  return s.epoch - diff
}

const seconds = function (s: Spacetime, n: number | string, goFwd?: boolean): number {
  n = validate(n)
  const old = s.clone()
  const diff = s.second() - n
  const shift = diff * ms.second
  s.epoch = s.epoch - shift
  s = fwdBkwd(s, old, goFwd, 'minute') // specify direction
  return s.epoch
}

const minutes = function (s: Spacetime, n: number | string, goFwd?: boolean): number {
  n = validate(n)
  const old = s.clone()
  const diff = s.minute() - n
  const shift = diff * ms.minute
  s.epoch -= shift
  confirm(s, old, 'second')
  s = fwdBkwd(s, old, goFwd, 'hour') // specify direction
  return s.epoch
}

const hours = function (s: Spacetime, n: number | string, goFwd?: boolean): number {
  n = validate(n)
  // Clamp to 0-23: hour 24 is rejected by walkTo(), which nulls the epoch.
  if (n >= 24) {
    n = 23
  } else if (n < 0) {
    n = 0
  }
  const old = s.clone()
  const diff = s.hour() - n
  const shift = diff * ms.hour
  s.epoch -= shift
  // oops, did we change the day?
  if (s.date() !== old.date()) {
    // walkTo() gets there by itself, even if the hour we want was skipped
    s = old.clone()
  }
  walkTo(s, {
    hour: n
  })
  if (s.epoch === null) {
    return null
  }
  confirm(s, old, 'minute')
  s = fwdBkwd(s, old, goFwd, 'day') // specify direction
  return s.epoch
}

const time = function (s: Spacetime, str: string, goFwd?: boolean): number {
  let m = str.match(/([0-9]{1,2})[:h]([0-9]{1,2})(:[0-9]{1,2})? ?(am|pm)?/)
  if (!m) {
    //fallback to support just '2am'
    m = str.match(/([0-9]{1,2}) ?(am|pm)/)
    if (!m) {
      return null // invalid time string - mark as invalid
    }
    m.splice(2, 0, '0') //add implicit 0 minutes
    m.splice(3, 0, '') //add implicit seconds
  }
  let h24 = false
  let hour = parseInt(m[1], 10)
  let minute = parseInt(m[2], 10)
  if (minute >= 60) {
    minute = 59
  }
  if (hour > 12) {
    h24 = true
  }
  //make the hour into proper 24h time
  if (h24 === false) {
    if (m[4] === 'am' && hour === 12) {
      //12am is midnight
      hour = 0
    }
    if (m[4] === 'pm' && hour < 12) {
      //12pm is noon
      hour += 12
    }
  }
  // handle seconds
  m[3] = m[3] || ''
  m[3] = m[3].replace(/:/, '')
  const sec = parseInt(m[3], 10) || 0
  const old = s.clone()
  s = s.hour(hour)
  s = s.minute(minute)
  s = s.second(sec)
  s = s.millisecond(0)
  s = fwdBkwd(s, old, goFwd, 'day') // specify direction
  return s.epoch
}

const date = function (s: Spacetime, n: number | string, goFwd?: boolean): number {
  n = validate(n)
  const asked = n
  //avoid setting february 31st (leap-aware, same as add())
  if (n > 28) {
    const max = getMonthLength(s.month(), s.year())
    if (n > max) {
      n = max
    }
  }
  //avoid setting < 0
  if (n <= 0) {
    n = 1
  }
  const old = s.clone()
  walkTo(s, {
    date: n
  })
  s = fwdBkwd(s, old, goFwd, 'month') // specify direction
  // the month beside it can be longer - april 30th goes back to march 31st
  if (goFwd !== undefined && n < asked) {
    return date(s, asked)
  }
  return s.epoch
}

const month = function (s: Spacetime, n: number | string, goFwd?: boolean): number {
  if (typeof n === 'string') {
    n = n.trim().toLowerCase()
    if (n === 'sept') {
      n = 'sep'
    }
    const num = mapping()[n]
    // '3' is april, the same as 3
    n = num === undefined && /^[0-9]+$/.test(n) ? Number(n) : num
  }
  n = validate(n)
  //don't go past december
  if (n >= 12) {
    n = 11
  }
  if (n <= 0) {
    n = 0
  }

  const asked = s.date()
  let d = asked
  //there's no 30th of february, etc. (leap-aware, same as add())
  const max = getMonthLength(n, s.year())
  if (d > max) {
    //make it as close as we can..
    d = max
  }
  const old = s.clone()
  walkTo(s, {
    month: n,
    date: d
  })
  s = fwdBkwd(s, old, goFwd, 'year') // specify direction
  // february can be longer in the year beside it
  if (goFwd !== undefined && d < asked) {
    return date(s, asked)
  }
  return s.epoch
}

const year = function (s: Spacetime, n: number | string): number {
  // support '97
  if (typeof n === 'string' && /^'[0-9]{2}$/.test(n)) {
    n = n.replace(/'/, '').trim()
    n = Number(n)
    // '89 is 1989
    if (n > 30) {
      //change this in 10y
      n = 1900 + n
    } else {
      // '12 is 2012
      n = 2000 + n
    }
  }
  n = validate(n)
  // Keep leap-day changes inside the destination month.
  const targetMonth = s.month()
  const targetDate = Math.min(s.date(), getMonthLength(targetMonth, n))
  walkTo(s, {
    year: n,
    month: targetMonth,
    date: targetDate
  })
  return s.epoch
}

// midnight on the monday of an iso week. Week 1 holds jan 4th
const isoWeekStart = (s: Spacetime, n: number): Spacetime => {
  s = s.month(0)
  s = s.date(4)
  s = s.day(1, false) // go backwards to monday
  return s.add(n - 1, 'weeks').startOf('day')
}

// midnight on the sunday of a us week. Week 1 holds jan 1st
const usWeekStart = (s: Spacetime, n: number): Spacetime => {
  s = s.month(0)
  s = s.date(1)
  s = s.day(0, false) // go backwards to sunday
  return s.add(n - 1, 'weeks').startOf('day')
}

// a week begins on another date each year, so look it up again in the year beside it
const directWeek = (
  s: Spacetime,
  old: Spacetime,
  n: number,
  goFwd: boolean | undefined,
  weekStart: typeof isoWeekStart
): Spacetime => {
  const start = weekStart(s, n)
  if (goFwd === true && start.isBefore(old)) {
    return weekStart(s.add(1, 'year'), n)
  }
  if (goFwd === false && start.isAfter(old)) {
    return weekStart(s.minus(1, 'year'), n)
  }
  return start
}

// (unlike the other setters, this returns a new instance)
const week = function (s: Spacetime, n: number | string, goFwd?: boolean): Spacetime {
  const old = s.clone()
  n = validate(n)
  // late december can already be week 1 of next year - stay in that week
  if (n === 1 && s.month() === 11 && s.week() === 1) {
    if (goFwd === undefined) {
      return s
    }
    s = s.year(s.year() + 1)
  }
  // jan 1st-3rd can belong to week 52/53 of the previous year
  // so asking for that week should stay in it, not jump a year ahead
  if (n >= 52 && s.month() === 0 && s.week() >= 52) {
    s = s.year(s.year() - 1)
  }
  return directWeek(s, old, n, goFwd, isoWeekStart)
}

// us week: weeks start sunday, week 1 holds jan 1st
const usWeek = function (s: Spacetime, n: number | string, goFwd?: boolean): Spacetime {
  const old = s.clone()
  n = validate(n)
  // late december can already be week 1 of next year - stay in that week
  if (n === 1 && s.month() === 11 && s.usWeek() === 1) {
    s = s.year(s.year() + 1)
  }
  return directWeek(s, old, n, goFwd, usWeekStart)
}

const dayOfYear = function (s: Spacetime, n: number | string, goFwd?: boolean): number {
  const ordinal = validate(n)
  const yearStart = s.startOf('year')
  const atOrdinal = (start: Spacetime) => {
    const offset = Math.min(Math.max(ordinal - 1, 0), isLeapYear(start.year()) ? 365 : 364)
    return confirm(start.add(offset, 'day'), s, 'hour')
  }
  const current = atOrdinal(yearStart)
  if (goFwd === true && current.isBefore(s)) {
    return atOrdinal(yearStart.add(1, 'year')).epoch
  }
  if (goFwd === false && current.isAfter(s)) {
    return atOrdinal(yearStart.minus(1, 'year')).epoch
  }
  return current.epoch
}

// walk to the day `offset` days after jan 1st of `year`, keeping the time of day
const fromJan1 = (s: Spacetime, target: number, offset: number): Spacetime => {
  const d = new Date(0)
  d.setUTCFullYear(target, 0, 1 + offset)
  s = s.date(1) // avoid month-length clamping on the way
  s = s.year(d.getUTCFullYear())
  s = s.month(d.getUTCMonth())
  s = s.date(d.getUTCDate())
  return s
}
const jan1Day = (target: number): number => {
  const d = new Date(0)
  d.setUTCFullYear(target, 0, 1)
  return d.getUTCDay()
}
// the same iso week and weekday in another week-year. A 53rd week becomes the 52nd when that year is short
const weekYear = (s: Spacetime, target: number): Spacetime => {
  const dow = jan1Day(target) || 7
  // monday of week 1 - jan 1st is in week 1 when it falls mon-thu
  let start = 1 - dow
  if (dow > 4) {
    start += 7
  }
  s = fromJan1(s, target, start + (s.week() - 1) * 7 + ((s.day() || 7) - 1))
  if (s.weekYear() > target) {
    s = s.subtract(1, 'week')
  }
  return s
}
// the same us week and weekday in another week-year
const usWeekYear = (s: Spacetime, target: number): Spacetime => {
  s = fromJan1(s, target, (s.usWeek() - 1) * 7 + s.day() - jan1Day(target))
  if (s.usWeekYear() > target) {
    s = s.subtract(1, 'week')
  }
  return s
}

export {
  milliseconds,
  weekYear,
  usWeekYear,
  seconds,
  minutes,
  hours,
  time,
  date,
  month,
  year,
  week,
  usWeek,
  dayOfYear,
  fwdBkwd,
}
