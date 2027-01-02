import { fieldNumber, direction, clockField, asMain, type ClockFields } from './_lib.ts'
import { long as months } from '../data/months.ts'
import { long as days, find as findDay, aliases } from '../data/days.ts'
import parseTime from '../input/formats/parseTime.ts'
import type Spacetime from './spacetime.ts'
import type { Units } from '../../types/temporal-types.js'

// a getter/setter for one Temporal clock field, eg hour()/hour(n)
interface ClockMethod {
  (this: Spacetime): number
  (this: Spacetime, value: number | string, forward?: boolean): Spacetime
}
const clockSetter = (key: string, field: string): ClockMethod =>
  function (this: Spacetime, value?: number | string, forward?: boolean) {
    if (value === undefined) {
      return clockField(this, field)
    }
    const result = this._with({ [field]: fieldNumber(value, key) } as ClockFields)
    const parents: Record<string, Units> = { second: 'minute', minute: 'hour', hour: 'day', date: 'month' }
    const parent = parents[key]
    const moved = parent ? direction(result, this, forward, parent) : result
    // the month beside it can be longer - april 30th goes back to march 31st
    return key === 'date' ? moved._with({ day: fieldNumber(value, key) }) : moved
  } as ClockMethod

const query = {
  year: clockSetter('year', 'year'),
  date: clockSetter('date', 'day'),
  hour: clockSetter('hour', 'hour'),
  minute: clockSetter('minute', 'minute'),
  second: clockSetter('second', 'second'),
  millisecond: clockSetter('millisecond', 'millisecond'),
  month: function (this: Spacetime, value?: number | string, forward?: boolean) {
    if (value === undefined) {
      return clockField(this, 'month') - 1
    }
    const result = this._with({ month: fieldNumber(value, 'month') + 1 })
    // february can be longer in the year beside it
    return direction(result, this, forward, 'year')._with({ day: this.date() })
  } as ClockMethod,
  monthName(value?: number | string, forward?: boolean) { return value === undefined ? months()[this.month()] || '' : this.month(value, forward) },
  day: function (this: Spacetime, value?: number | string, forward?: boolean) {
    const day = clockField(this, 'dayOfWeek') % 7
    if (value === undefined) {
      return day
    }
    if (typeof value === 'string') {
      const name = value.toLowerCase()
      value = aliases[name] == null ? findDay(name) : aliases[name]
    }
    if (!Number.isInteger(Number(value)) || Number(value) < 0 || Number(value) > 6) {
      throw new RangeError('Invalid weekday')
    }
    let delta = Number(value) - day
    if (forward === true && delta < 0) {
      delta += 7
    } else if (forward === false && delta > 0) {
      delta -= 7
    }
    return this.add(delta, 'day')
  } as ClockMethod,
  dayName(value?: number | string, forward?: boolean) { return value === undefined ? days()[this.day()] || '' : this.day(value, forward) },
  dayOfYear: function (this: Spacetime, value?: number | string) {
    if (value === undefined) {
      return clockField(this, 'dayOfYear')
    }
    return this.add(Number(value) - this.dayOfYear(), 'day')
  } as ClockMethod,
  week: function (this: Spacetime, value?: number | string, forward?: boolean) {
    if (value === undefined) {
      return clockField(this, 'weekOfYear')
    }
    // January 4 always belongs to the first ISO week of the calendar year.
    const inYear = (year: number) => this._with({ year, month: 1, day: 4 })
      .day(1, false).startOf('day').add(Number(value) - 1, 'week')
    const result = inYear(this.year())
    if (forward === true && result.epoch < this.epoch) {
      return inYear(this.year() + 1)
    }
    if (forward === false && result.epoch > this.epoch) {
      return inYear(this.year() - 1)
    }
    return result
  } as ClockMethod,
  // US week number (1-53), like moment: weeks start sunday, and the week holding jan 1st is week 1 of that year
  usWeek: function (this: Spacetime, value?: number | string, forward?: boolean) {
    if (value === undefined) {
      // if this week's saturday is in next year, the week already belongs to it
      if (this.add(6 - this.day(), 'day').year() > this.year()) {
        return 1
      }
      const jan1 = this._with({ month: 1, day: 1 })
      return Math.floor((this.dayOfYear() - 1 + jan1.day()) / 7) + 1
    }
    const inYear = (year: number) => this._with({ year, month: 1, day: 1 })
      .day(0, false).startOf('day').add(Number(value) - 1, 'week')
    // late december can already be week 1 of next year - stay in that week
    const skip = Number(value) === 1 && this.month() === 11 && this.usWeek() === 1 ? 1 : 0
    const result = inYear(this.year() + skip)
    if (forward === true && result.epoch < this.epoch) {
      return inYear(this.year() + 1)
    }
    if (forward === false && result.epoch > this.epoch) {
      return inYear(this.year() - 1)
    }
    return result
  } as ClockMethod,
  // ISO week-year: the year .week() belongs to
  weekYear: function (this: Spacetime, value?: number | string) {
    if (value !== undefined) {
      // the same iso week and weekday in another week-year - a short year turns week 53 into 52
      const year = Number(value)
      const dow = this._with({ year, month: 1, day: 1 }).day() || 7
      const start = dow > 4 ? 8 - dow : 1 - dow // monday of week 1, as days after jan 1st
      let s = this._with({ year, month: 1, day: 1 }).add(start + (this.week() - 1) * 7 + (this.day() || 7) - 1, 'day')
      if (s.weekYear() > year) {
        s = s.subtract(1, 'week')
      }
      return s
    }
    const week = this.week()
    if (week >= 52 && this.month() === 0) {
      return this.year() - 1
    }
    if (week === 1 && this.month() === 11) {
      return this.year() + 1
    }
    return this.year()
  } as ClockMethod,
  // US week-year: late december can already be week 1 of next year
  usWeekYear: function (this: Spacetime, value?: number | string) {
    if (value !== undefined) {
      const year = Number(value)
      const jan1 = this._with({ year, month: 1, day: 1 })
      let s = jan1.add((this.usWeek() - 1) * 7 + this.day() - jan1.day(), 'day')
      if (s.usWeekYear() > year) {
        s = s.subtract(1, 'week')
      }
      return s
    }
    if (this.usWeek() === 1 && this.month() === 11) {
      return this.year() + 1
    }
    return this.year()
  } as ClockMethod,
  weekStart(value?: number | string) {
    if (typeof value === 'string') {
      const name = value.trim().toLowerCase()
      value = findDay(name)
    }
    if (Number.isInteger(value) && value >= 0 && value < 7) {
      this._weekStart = value
    }
    return this
  },
  quarter: function (this: Spacetime, value?: number | string) {
    if (value === undefined) {
      return Math.floor(this.month() / 3) + 1
    }
    value = Number(String(value).replace(/^q/i, ''))
    return this._with({ month: (value - 1) * 3 + 1, day: 1 }).startOf('day')
  } as ClockMethod,
  decade(value?: number | string) { return value === undefined ? Math.floor(this.year() / 10) * 10 : this.year(Number(value)) },
  century(value?: number | string) {
    if (value !== undefined) {
      return this.year((Number(value) - 1) * 100)
    }
    const year = this.year()
    const num = Math.trunc(year / 100)
    return year < 0 ? num - 1 : num + 1
  },
  millennium(value?: number | string) {
    return value === undefined ? Math.floor(this.year() / 1000) + 1 : this.year((Number(value) - 1) * 1000 || 1)
  },
  era(value?: string) {
    if (value !== undefined) {
      value = value.trim().toLowerCase()
      if (value !== 'bc' && value !== 'ad') {
        throw new RangeError('Invalid era')
      }
      return this.year(Math.abs(this.year()) * (value === 'bc' ? -1 : 1))
    }
    if (!this.isValid()) {
      return ''
    }
    return this.year() < 0 ? 'BC' : 'AD'
  },
  hour12: function (this: Spacetime, value?: number | string, forward?: boolean) {
    if (value === undefined) {
      return this.isValid() ? this.hour() % 12 || 12 : NaN
    }
    const match = String(value).trim().toLowerCase().match(/^([0-9]{1,2})(am|pm)$/)
    if (!match || Number(match[1]) < 1 || Number(match[1]) > 12) {
      throw new RangeError('Invalid 12-hour clock value')
    }
    return this.hour(Number(match[1]) % 12 + (match[2] === 'pm' ? 12 : 0), forward)
  } as ClockMethod,
  hourFloat: function (this: Spacetime, value?: number | string, forward?: boolean) {
    if (value === undefined) {
      return this.hour() + this.minute() / 60
    }
    // count whole minutes, so 5.3 is 5:18 and not 5:17 (0.3 * 60 is 17.999999999999996)
    // (drop the float noise first, then truncate any part-minute like the main library does)
    const total = Math.trunc(Number((Number(value) * 60).toFixed(6)))
    const result = this._with({ hour: Math.trunc(total / 60), minute: total % 60 })
    return direction(result, this, forward, 'day')
  } as ClockMethod,
  ampm(value?: string, forward?: boolean) {
    if (value === undefined) {
      if (!this.isValid()) {
        return ''
      }
      return this.hour() >= 12 ? 'pm' : 'am'
    }
    value = value.trim().toLowerCase()
    if (value !== 'am' && value !== 'pm') {
      throw new RangeError('Invalid AM/PM value')
    }
    return this.hour(this.hour() % 12 + (value === 'pm' ? 12 : 0), forward)
  },
  time(value?: string, forward?: boolean) {
    if (value === undefined) {
      if (!this.isValid()) {
        return ''
      }
      return `${this.hour12()}:${String(this.minute()).padStart(2, '0')}${this.ampm()}`
    }
    const s = this.clone()
    if (!s.isValid()) {
      return s
    }
    s._pending = s._value.toPlainDateTime()
    const result = parseTime(asMain(s), value) as unknown as Spacetime
    if (result.isValid()) {
      result._value = result._pending.toZonedDateTime(result.tz)
      result._pending = null
    }
    return direction(result, this, forward, 'day')
  },
  leapYear() { return clockField(this, 'inLeapYear', false) },
  daysInMonth() { return clockField(this, 'daysInMonth') }
}

export default {
  ...query,
  // synonyms
  hours: query.hour,
  hour24: query.hour,
  h24: query.hour,
  h12: query.hour12,
  minutes: query.minute,
  seconds: query.second,
  milliseconds: query.millisecond,
  years: query.year,
  months: query.month,
  days: query.day,
  millenium: query.millennium
}
