import walkTo from './set/walk.ts'
import ms from '../data/milliseconds.ts'
import { months, daysBack, days, getMonthLength } from './set/_model.ts'
import { normalize, getUnit, type UnitKey } from '../fns.ts'
import addFraction from './_lib/fractional.ts'
import type { DateParts, TimeUnit, Spacetime } from '../types/index.ts'
// this logic is a bit of a mess,
// but briefly:
// millisecond-math, and some post-processing covers most-things
// we 'model' the calendar here only a little bit
// and that usually works-out...

const order: UnitKey[] = ['millisecond', 'second', 'minute', 'hour', 'date', 'month']
const keep: Record<string, UnitKey[]> = {
  second: order.slice(0, 1),
  minute: order.slice(0, 2),
  quarterhour: order.slice(0, 2),
  // hours are elapsed time - a half-hour dst shift (lord howe) moves the clock minutes
  hour: order.slice(0, 2),
  date: order.slice(0, 4),
  month: order.slice(0, 4),
  quarter: order.slice(0, 4),
  season: order.slice(0, 4),
  year: order,
  decade: order,
  century: order
}
keep.season = keep.date
keep.quarter = keep.date

// Units need to be dst adjuested
const dstAwareUnits: Record<string, boolean> = {
  year: true,
  quarter: true,
  season: true,
  month: true,
  date: true
}

const keepDate: Record<string, boolean> = {
  month: true,
  quarter: true,
  season: true,
  year: true,
  decade: true,
  century: true
}

const add = function (this: Spacetime, num: number, unit: TimeUnit) {
  let s = this.clone()

  if (!s.isValid() || !unit || num === 0) {
    return s //don't bother
  }
  const old = this.clone()
  const inputUnit = unit
  unit = normalize(unit)
  if (unit === 'millisecond') {
    s.epoch += num
    return s
  }
  // support 'fortnight' alias
  if (unit === 'fortnight') {
    num *= 2
    unit = 'week'
  }
  if (unit === 'millennium') {
    return s.add(num * 1000, 'year')
  }
  // support 0.5 days, etc
  if (Number.isFinite(num) && !Number.isInteger(num)) {
    const fractional = addFraction(s, num, unit)
    if (fractional) {
      return fractional
    }
  }
  // a week is 7 days - walk it like days, so a skipped midnight can't move the date or time
  if (unit === 'week') {
    return s.add(num * 7, 'day')
  }
  if (
    !Object.prototype.hasOwnProperty.call(ms, unit) &&
    !Object.prototype.hasOwnProperty.call(keep, unit) &&
    unit !== 'weekend'
  ) {
    if (s.silent === false) {
      console.warn(`Warn: unsupported arithmetic unit "${inputUnit}"`) // eslint-disable-line no-console
    }
    return s
  }
  //move forward by the estimated milliseconds (rough)
  if (ms[unit]) {
    s.epoch += ms[unit] * num
  } else if (unit === 'weekend') {
    s.epoch += ms.day * (num * 7)
  } else if (unit === 'quarter' || unit === 'season') {
    s.epoch += ms.month * (num * 3)
  } else if (unit === 'quarterhour') {
    s.epoch += ms.minute * 15 * num
  }
  if (!s.isValid()) {
    return s
  }
  //now ensure our milliseconds/etc are in-line
  let want: DateParts = {}
  if (keep[unit]) {
    keep[unit].forEach((u) => {
      want[u] = getUnit(old, u)
    })
  }

  if (dstAwareUnits[unit]) {
    const diff = old.timezone().current.offset - s.timezone().current.offset
    s.epoch += diff * 3600 * 1000
  }

  //ensure month/year has ticked-over
  if (unit === 'month') {
    want.month = old.month() + num
    //month is the one unit we 'model' directly
    want = months(want, old)
  }
  if (unit === 'weekend' && s.day() !== 6) {
    s = s.day(6, true) //ensure it's saturday
  }
  //support 25-hour day-changes on dst-changes
  else if (unit === 'date') {
    if (num < 0) {
      want = daysBack(want, old, num)
    } else {
      //specify a naive date number, if it's easy to do...
      const sum = old.date() + num
      // ok, model this one too
      want = days(want, old, sum)
    }
    //manually punt it if we haven't moved at all..
    if (num !== 0 && old.isSame(s, 'day')) {
      want.date = old.date() + num
    }
  }
  // ensure a quarter (or season) is 3 months over
  else if (unit === 'quarter' || unit === 'season') {
    want.month = old.month() + num * 3
    want.year = old.year()
    // handle rollover
    if (want.month < 0) {
      const years = Math.floor(want.month / 12)
      const remainder = want.month + Math.abs(years) * 12
      want.month = remainder
      want.year += years
    } else if (want.month >= 12) {
      const years = Math.floor(want.month / 12)
      want.month = want.month % 12
      want.year += years
    }
    want.date = old.date()
  }
  //ensure year has changed (leap-years)
  else if (unit === 'year') {
    const wantYear = old.year() + num
    const haveYear = s.year()
    // walk to the target year, and clamp feb 29th against it
    want.year = wantYear
    if (haveYear < wantYear) {
      const toAdd = Math.floor(num / 4) || 1 //approx num of leap-days
      s.epoch += Math.abs(ms.day * toAdd)
    } else if (haveYear > wantYear) {
      const toAdd = Math.floor(num / 4) || 1 //approx num of leap-days
      s.epoch += ms.day * toAdd
    }
  }
  //these are easier
  else if (unit === 'decade') {
    want.year = old.year() + num * 10
  } else if (unit === 'century') {
    want.year = old.year() + num * 100
  }
  //keep current date, unless the month doesn't have it.
  if (keepDate[unit]) {
    const year = want.year !== undefined ? want.year : old.year()
    const max = getMonthLength(want.month, year)
    want.date = old.date()
    if (want.date > max) {
      want.date = max
    }
  }
  if (Object.keys(want).length > 1) {
    walkTo(s, want)
  }
  return s
}

//subtract is only add *-1
const subtract = function (this: Spacetime, num: number, unit: TimeUnit) {
  const s = this.clone()
  return s.add(num * -1, unit)
}
//add aliases
const methods = { add, subtract, minus: subtract, plus: add }

export default methods
