import isSecondWeek from '../methods/_lib/fortnight.ts'
import addFraction from '../methods/_lib/fractional.ts'
import type { TimeUnit } from '../types/index.ts'
import { duration, unitName, isBoundary, asMain, type ClockFields } from './_lib.ts'

const arithmetic = {
  add(amount: number | string, unit: string) {
    if (!this.isValid() || !unit || Number(amount) === 0) {
      return this.clone()
    }
    const name = unitName(unit)
    const values = duration(Number(amount), name)
    if (!values) {
      if (this.silent === false) {
        console.warn(`Warn: unsupported arithmetic unit "${unit}"`) // eslint-disable-line no-console
      }
      return this.clone()
    }
    if (Number.isFinite(Number(amount)) && !Number.isInteger(Number(amount))) {
      const fractional = addFraction(asMain(this.clone()), Number(amount), (name === 'day' ? 'date' : name) as TimeUnit)
      if (fractional) {
        return fractional
      }
    }
    let result = this._result(this._clock.add(values))
    if (name === 'weekend' && result.day() !== 6) {
      result = result.day(6, true)
    }
    return result
  },
  subtract(amount: number | string, unit: string) { return this.add(-Number(amount), unit) },
  startOf(unit: string) {
    unit = unitName(unit)
    if (!this.isValid() || !isBoundary(unit)) {
      return this.clone()
    }
    const s = this.clone()
    const values: ClockFields = { microsecond: 0, nanosecond: 0 }
    if (unit === 'millisecond') {
      return s._with(values)
    }
    const clock = ['second', 'minute', 'hour']
    const index = clock.indexOf(unit)
    if (index !== -1 || unit === 'quarterhour') {
      values.millisecond = 0
      if (index >= 1 || unit === 'quarterhour') {
        values.second = 0
      }
      if (index >= 2) {
        values.minute = 0
      }
      if (unit === 'quarterhour') {
        values.minute = Math.floor(s.minute() / 15) * 15
      }
      return s._with(values)
    }
    if (unit === 'fortnight') {
      const week = s.startOf('week')
      if (isSecondWeek(week.year(), week.month(), week.date())) {
        return week.subtract(1, 'week').startOf('day')
      }
      return week
    }
    if (unit === 'week') {
      return s.subtract((s.day() - s._weekStart + 7) % 7, 'day').startOf('day')
    }
    if (unit === 'month' || unit === 'quarter') {
      values.day = 1
      if (unit === 'quarter') {
        values.month = (s.quarter() - 1) * 3 + 1
      }
    } else if (unit === 'season') {
      // seasons begin on the 1st of march, june, september and december, in either hemisphere
      // (january and february belong to the season that began last december)
      const month = s.month() + 1
      values.day = 1
      values.month = month < 3 ? 12 : Math.floor(month / 3) * 3
      if (month < 3) {
        values.year = s.year() - 1
      }
    } else if (['year', 'decade', 'century', 'millennium'].includes(unit)) {
      values.month = 1
      values.day = 1
      const size = { year: 1, decade: 10, century: 100, millennium: 1000 }[unit]
      values.year = Math.floor(s.year() / size) * size
    } else if (unit !== 'day') {
      return s
    }
    const result = s._with(values)
    if (result._pending) {
      return result._with({ hour: 0, minute: 0, second: 0, millisecond: 0 })
    }
    return result._result(result._value.startOfDay())
  },
  endOf(unit: string) { return isBoundary(unit) ? this.startOf(unit).add(1, unit).startOf(unit).subtract(1, 'millisecond') : this.clone() },
  next(unit: string) { return isBoundary(unit) ? this.add(1, unit).startOf(unit) : this.clone() },
  last(unit: string) { return isBoundary(unit) ? this.subtract(1, unit).startOf(unit) : this.clone() },
  progress(unit: string): number {
    if (!this.isValid() || !isBoundary(unit)) {
      return NaN
    }
    const start = this.startOf(unit)
    const end = start.add(1, unit).startOf(unit)
    if (!start.isValid() || !end.isValid()) {
      return NaN
    }
    return (this.epoch - start.epoch) / (end.epoch - start.epoch)
  },
  nearest(unit: string) {
    // the closer of floor and ceil - both leave a boundary alone, so this does too
    const start = this.startOf(unit)
    const end = this.ceil(unit)
    // (an exact tie keeps the earlier boundary, like the main library)
    return this.epoch - start.epoch > end.epoch - this.epoch ? end : start
  },
  // round up to the next boundary; a date already on one stays put
  ceil(unit: string) {
    if (!this.isValid() || !isBoundary(unit)) {
      return this.clone()
    }
    const start = this.startOf(unit)
    // (compare the full-precision clocks, not the millisecond epochs)
    if (String(start._clock) === String(this._clock)) {
      return start
    }
    // step forward and re-align, in case a dst change moved us off the boundary
    // one step is nearly always enough, but a repeated dst half-hour (lord howe)
    // can land back on the same boundary, so allow a second
    let upper = start
    for (let i = 1; i <= 3 && upper.epoch <= this.epoch; i += 1) {
      upper = start.add(i, unit).startOf(unit)
    }
    return upper.epoch > this.epoch ? upper : start.add(1, unit)
  }
}

export default {
  ...arithmetic,
  // aliases
  plus: arithmetic.add,
  minus: arithmetic.subtract,
  round: arithmetic.nearest,
  floor: arithmetic.startOf
}
