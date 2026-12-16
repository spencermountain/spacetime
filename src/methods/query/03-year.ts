import {
  dayOfYear as _dayOfYear,
  week as setWeek,
  month as _month,
  year as _year,
  fwdBkwd
} from '../set/set.ts'
import { getMonthLength } from '../set/_model.ts'
import { long } from '../../data/months.ts'
import quarters from '../../data/quarters.ts'
import seasons from '../../data/seasons.ts'
import ms from '../../data/milliseconds.ts'
import type { Spacetime, GetSet } from '../../types/index.ts'

const clearMinutes = (s: Spacetime) => {
  s = s.minute(0)
  s = s.second(0)
  s = s.millisecond(1)
  return s
}

const millennium = function (input?: string | number) {
  if (input !== undefined) {
    if (typeof input === 'string') {
      input = input.replace(/([0-9])(th|rd|st|nd)/, '$1') //fix ordinals
      input = Number(input)
      if (isNaN(input)) {
        console.warn('Spacetime: Invalid millennium input') // eslint-disable-line no-console
        return this
      }
    }
    if (input > 0) {
      input -= 1
    }
    let year = input * 1000
    // there is no year 0
    if (year === 0) {
      year = 1
    }
    return this.year(year)
  }
  // get the current millennium
  let num = Math.floor(this.year() / 1000)
  if (num >= 0) {
    num += 1
  }
  return num
}

const methods = {
  // day 0-366
  dayOfYear: function (this: Spacetime, num?: number | string, goFwd?: boolean) {
    if (num !== undefined) {
      const s = this.clone()
      s.epoch = _dayOfYear(s, num, goFwd)
      return s
    }
    //days since newyears - jan 1st is 1, jan 2nd is 2...
    const d = this.d
    let sum = d.getUTCDate()
    const month = d.getUTCMonth()
    const year = d.getUTCFullYear()
    //count the num days in each month
    for (let i = 0; i < month; i++) {
      sum += getMonthLength(i, year)
    }
    return sum
  } as GetSet<number, number | string>,

  //since the start of the year
  week: function (this: Spacetime, num?: number | string, goFwd?: boolean) {
    // week-setter
    if (num !== undefined) {
      let s = this.clone()
      s = setWeek(s, num, goFwd)
      s = clearMinutes(s)
      return s
    }
    //find-out which week it is:
    const thisOne = this.epoch
    let tmp = this.clone()

    // first - are we in week 1 of the next year?
    if (tmp.month() === 11 && tmp.date() >= 29) {
      const startNext = setWeek(tmp.add(15, 'days'), 1, false)
      if (startNext.epoch <= tmp.epoch) {
        return 1
      }
    }
    // Ok, calculate which week we're in:
    // go to the first week of the year
    tmp = tmp.month(0) // go to jan 1
    tmp = tmp.date(1)
    tmp = clearMinutes(tmp)
    tmp = tmp.day(1, false) // go backward to monday
    if (tmp.month() === 11 && tmp.date() < 29) {
      tmp = tmp.add(1, 'week')
    }

    tmp = tmp.minus(2, 'hours') // fudge for any DST
    //if the week technically hasn't started yet
    if (tmp.epoch > thisOne) {
      return 1
    }
    //speed it up, if we can
    let i = 0
    const skipWeeks = this.month() * 4
    tmp.epoch += ms.week * skipWeeks
    i += skipWeeks
    for (; i <= 53; i++) {
      if (tmp.epoch > thisOne) {
        return i
      }
      tmp = tmp.add(1, 'week')
    }
    return 52
  } as GetSet<number, number | string>,
  // ISO-8601 week number (1-53): weeks start monday, week 1 holds jan 4th
  isoWeek: function (this: Spacetime) {
    const d = this.d
    // use the local calendar date only, so dst and offsets cannot shift it
    const tmp = new Date(0)
    tmp.setUTCFullYear(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())
    // the thursday of this week decides which year the week belongs to
    const weekday = tmp.getUTCDay() || 7
    tmp.setUTCDate(tmp.getUTCDate() + 4 - weekday)
    const jan1 = new Date(0)
    jan1.setUTCFullYear(tmp.getUTCFullYear(), 0, 1)
    return Math.ceil(((tmp.getTime() - jan1.getTime()) / ms.day + 1) / 7)
  },
  //either name or number
  month: function (this: Spacetime, input?: number | string, goFwd?: boolean) {
    if (input !== undefined) {
      const s = this.clone()
      s.epoch = _month(s, input, goFwd)
      return s
    }
    return this.d.getUTCMonth()
  } as GetSet<number, number | string>,
  //'january'
  monthName: function (this: Spacetime, input?: number | string, goFwd?: boolean) {
    if (input !== undefined) {
      let s = this.clone()
      s = s.month(input, goFwd)
      return s
    }
    return long()[this.month()]
  } as GetSet<string, number | string>,

  //q1, q2, q3, q4
  quarter: function (this: Spacetime, num?: number | string, goFwd?: boolean) {
    if (num !== undefined) {
      let s = this.clone()
      if (typeof num === 'string') {
        num = num.replace(/^q/i, '')
        num = parseInt(num, 10)
      }
      if (quarters[num]) {
        const month = quarters[num][0]
        s = s.month(month)
        s = s.date(1)
        s = s.startOf('day')
        return fwdBkwd(s, this, goFwd, 'year')
      }
      return s
    }
    const month = this.d.getUTCMonth()
    for (let i = 1; i < quarters.length; i++) {
      if (month < quarters[i][0]) {
        return i - 1
      }
    }
    return 4
  } as GetSet<number, number | string>,

  //spring, summer, winter, fall
  season: function (this: Spacetime, input?: number | string, goFwd?: boolean) {
    let hem = 'north'
    if (this.hemisphere() === 'South') {
      hem = 'south'
    }
    if (input !== undefined) {
      // setter
      let s = this.clone()
      for (let i = 0; i < seasons[hem].length; i++) {
        if (input === seasons[hem][i][0]) {
          s = s.month(seasons[hem][i][1])
          s = s.date(1)
          s = s.startOf('day')
          return fwdBkwd(s, this, goFwd, 'year')
        }
      }
      return s
    }
    const month = this.d.getUTCMonth()
    for (let i = 0; i < seasons[hem].length - 1; i++) {
      if (month >= seasons[hem][i][1] && month < seasons[hem][i + 1][1]) {
        return seasons[hem][i][0]
      }
    }
    return hem === 'north' ? 'winter' : 'summer'
  } as GetSet<string, number | string>,

  //the year number
  year: function (this: Spacetime, num?: number | string) {
    if (num !== undefined) {
      const s = this.clone()
      s.epoch = _year(s, num)
      return s
    }
    return this.d.getUTCFullYear()
  } as GetSet<number, number | string>,

  //bc/ad years
  era: function (this: Spacetime, str?: string) {
    if (str !== undefined) {
      const s = this.clone()
      str = str.toLowerCase()
      //TODO: there is no year-0AD i think. may have off-by-1 error here
      const year = s.d.getUTCFullYear()
      //make '1992' into 1992bc..
      if (str === 'bc' && year > 0) {
        s.epoch = _year(s, year * -1)
      }
      //make '1992bc' into '1992'
      if (str === 'ad' && year < 0) {
        s.epoch = _year(s, year * -1)
      }
      return s
    }
    if (this.d.getUTCFullYear() < 0) {
      return 'BC'
    }
    return 'AD'
  } as GetSet<string, string>,

  // 2019 -> 2010
  decade: function (this: Spacetime, input?: number | string) {
    if (input !== undefined) {
      input = String(input)
      input = input.replace(/([0-9])'?s$/, '$1') //1950's
      input = input.replace(/([0-9])(th|rd|st|nd)/, '$1') //fix ordinals
      if (!input) {
        console.warn('Spacetime: Invalid decade input') // eslint-disable-line no-console
        return this
      }
      // assume 20th century?? for '70s'.
      if (input.length === 2 && /[0-9][0-9]/.test(input)) {
        input = '19' + input
      }
      let year = Number(input)
      if (isNaN(year)) {
        return this
      }
      // round it down to the decade
      year = Math.floor(year / 10) * 10
      return this.year(year) //.startOf('decade')
    }
    return this.startOf('decade').year()
  } as GetSet<number, number | string>,
  // 1950 -> 19+1
  century: function (this: Spacetime, input?: number | string) {
    if (input !== undefined) {
      if (typeof input === 'string') {
        input = input.replace(/([0-9])(th|rd|st|nd)/, '$1') //fix ordinals
        input = input.replace(/(?<![0-9])([0-9]+) ?(b\.?c\.?|a\.?d\.?)/i, (a, b, c) => {
          if (/b\.?c\.?/i.test(c)) {
            b = '-' + b
          }
          return b
        })
        input = input.replace(/c$/, '') //20thC
      }
      let year = Number(input)
      if (isNaN(year)) {
        console.warn('Spacetime: Invalid century input') // eslint-disable-line no-console
        return this
      }
      // there is no century 0
      if (year === 0) {
        year = 1
      }
      if (year >= 0) {
        year = (year - 1) * 100
      } else {
        year = (year + 1) * 100
      }
      return this.year(year)
    }
    // century getter
    let num = this.startOf('century').year()
    num = Math.floor(num / 100)
    if (num < 0) {
      return num - 1
    }
    return num + 1
  } as GetSet<number, number | string>,
  // 2019 -> 2+1
  millenium: millennium,
  // alias without typo
  millennium: millennium
}
export default methods
