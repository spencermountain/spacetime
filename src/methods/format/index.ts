import { titleCase, zeroPad, ordinal } from '../../fns.ts'
import { short } from '../../data/months.ts'
import { short as _short } from '../../data/days.ts'
import { useTitleCase } from '../../data/caseFormat.ts'
import isoOffset from './_offset.ts'
import timezoneShort from './_timezoneShort.ts'
import type { Spacetime } from '../../types/index.ts'

const applyCaseFormat = (str: string): string => {
  if (useTitleCase()) {
    return titleCase(str)
  }
  return str
}

// iso-year padding
const padYear = (num: number): string => {
  if (num >= 0) {
    return zeroPad(num, 4)
  } else {
    num = Math.abs(num)
    return '-' + zeroPad(num, 4)
  }
}

type Formatter = (s: Spacetime) => string | number | object

const format: Record<string, Formatter> = {
  day: (s) => applyCaseFormat(s.dayName()),
  'day-short': (s) => applyCaseFormat(_short()[s.day()]),
  'day-number': (s) => s.day(),
  'day-ordinal': (s) => ordinal(s.day()),
  'day-pad': (s) => zeroPad(s.day()),

  date: (s) => s.date(),
  'date-ordinal': (s) => ordinal(s.date()),
  'date-pad': (s) => zeroPad(s.date()),

  month: (s) => applyCaseFormat(s.monthName()),
  'month-short': (s) => applyCaseFormat(short()[s.month()]),
  'month-number': (s) => s.month(),
  'month-ordinal': (s) => ordinal(s.month()),
  'month-pad': (s) => zeroPad(s.month()),
  'iso-month': (s) => zeroPad(s.month() + 1), //1-based months

  year: (s) => {
    let year = s.year()
    if (year > 0) {
      return year
    }
    year = Math.abs(year)
    return year + ' BC'
  },
  'year-short': (s) => {
    let year = s.year()
    if (year > 0) {
      return `'${zeroPad(year % 100)}`
    }
    year = Math.abs(year)
    return year + ' BC'
  },
  'iso-week': (s) => s.week(),
  'iso-week-pad': (s) => zeroPad(s.week()),
  'us-week': (s) => s.usWeek(),
  'us-week-pad': (s) => zeroPad(s.usWeek()),
  'iso-week-year': (s) => s.weekYear(),
  'us-week-year': (s) => s.usWeekYear(),
  // iso-8601 week date, like '2017-W14-1'
  'iso-week-date': (s) => {
    const year = s.weekYear()
    let str = zeroPad(Math.abs(year), 4)
    if (year < 0) {
      str = '-' + str
    }
    return `${str}-W${zeroPad(s.week())}-${s.day() || 7}`
  },
  'iso-year': (s) => {
    const year = s.year()
    if (year > 9999) {
      return '+' + zeroPad(year, 6)
    }
    const isNegative = year < 0
    let str = zeroPad(Math.abs(year), 4) //0-padded
    if (isNegative) {
      //negative years are for some reason 6-digits ('-00008')
      str = zeroPad(str, 6)
      str = '-' + str
    }
    return str
  },

  time: (s) => s.time(),
  'time-24': (s) => `${s.hour24()}:${zeroPad(s.minute())}`,
  'time-24-pad': (s) => `${zeroPad(s.hour24())}:${zeroPad(s.minute())}`,

  hour: (s) => s.hour12(),
  'hour-pad': (s) => zeroPad(s.hour12()),
  'hour-24': (s) => s.hour24(),
  'hour-24-pad': (s) => zeroPad(s.hour24()),

  minute: (s) => s.minute(),
  'minute-pad': (s) => zeroPad(s.minute()),
  second: (s) => s.second(),
  'second-pad': (s) => zeroPad(s.second()),
  millisecond: (s) => s.millisecond(),
  'millisecond-pad': (s) => zeroPad(s.millisecond(), 3),

  ampm: (s) => s.ampm(),
  AMPM: (s) => s.ampm().toUpperCase(),
  quarter: (s) => 'Q' + s.quarter(),
  season: (s) => s.season(),
  era: (s) => s.era(),
  json: (s) => s.json(),
  timezone: (s) => s.timezone().name,
  'timezone-short': timezoneShort,
  offset: (s) => isoOffset(s),

  numeric: (s) => `${s.year()}/${zeroPad(s.month() + 1)}/${zeroPad(s.date())}`, // yyyy/mm/dd
  'numeric-us': (s) => `${zeroPad(s.month() + 1)}/${zeroPad(s.date())}/${s.year()}`, // mm/dd/yyyy
  'numeric-uk': (s) => `${zeroPad(s.date())}/${zeroPad(s.month() + 1)}/${s.year()}`, //dd/mm/yyyy
  'mm/dd': (s) => `${zeroPad(s.month() + 1)}/${zeroPad(s.date())}`, //mm/dd

  // ... https://en.wikipedia.org/wiki/ISO_8601 ;(((
  iso: (s) => {
    const year = s.format('iso-year')
    const month = zeroPad(s.month() + 1) //1-based months
    const date = zeroPad(s.date())
    const hour = zeroPad(s.h24())
    const minute = zeroPad(s.minute())
    const second = zeroPad(s.second())
    const ms = zeroPad(s.millisecond(), 3)
    const offset = isoOffset(s)
    return `${year}-${month}-${date}T${hour}:${minute}:${second}.${ms}${offset}` //2018-03-09T08:50:00.000-05:00
  },
  'iso-short': (s) => {
    const month = zeroPad(s.month() + 1) //1-based months
    const date = zeroPad(s.date())
    const year = padYear(s.year())
    return `${year}-${month}-${date}` //2017-02-15
  },
  'iso-utc': (s) => {
    return new Date(s.epoch).toISOString() //2017-03-08T19:45:28.367Z
  },
  'iso-full': (s) => {
    // like Temporal, leave off any trailing zeros in the milliseconds ('.120' is '.12')
    const offset = isoOffset(s)
    const ms = s.millisecond()
    const fraction = ms ? '.' + String(ms / 1000).slice(2) : ''
    let iso = s.format('iso').slice(0, -(offset.length + 4)) + fraction + offset
    const iana = s.timezone().name
    if (iana) {
      iso += `[${iana}]`
    }
    return iso
  },

  sql: (s) => {
    const year = s.format('iso-year')
    const month = zeroPad(s.month() + 1) //1-based months
    const date = zeroPad(s.date())
    const hour = zeroPad(s.h24())
    const minute = zeroPad(s.minute())
    const second = zeroPad(s.second())
    return `${year}-${month}-${date} ${hour}:${minute}:${second}` //2017-03-08 19:45:28
  },

  //i made these up
  nice: (s) => `${short()[s.month()]} ${ordinal(s.date())}, ${s.time()}`,
  'nice-24': (s) =>
    `${short()[s.month()]} ${ordinal(s.date())}, ${s.hour24()}:${zeroPad(s.minute())}`,
  'nice-year': (s) => `${short()[s.month()]} ${ordinal(s.date())}, ${s.year()}`,
  'nice-day': (s) =>
    `${_short()[s.day()]} ${applyCaseFormat(short()[s.month()])} ${ordinal(s.date())}`,
  'nice-full': (s) =>
    `${s.dayName()} ${applyCaseFormat(s.monthName())} ${ordinal(s.date())}, ${s.time()}`,
  'nice-full-24': (s) =>
    `${s.dayName()} ${applyCaseFormat(s.monthName())} ${ordinal(
      s.date()
    )}, ${s.hour24()}:${zeroPad(s.minute())}`
}
//aliases
const aliases: Record<string, string> = {
  'day-name': 'day',
  'month-name': 'month',
  'iso 8601': 'iso',
  'iso 9075': 'sql',
  'time-h24': 'time-24',
  'time-12': 'time',
  'time-h12': 'time',
  tz: 'timezone',
  iana: 'timezone',
  'day-num': 'day-number',
  'month-num': 'month-number',
  'month-iso': 'iso-month',
  'year-iso': 'iso-year',
  week: 'iso-week',
  'week-pad': 'iso-week-pad',
  'week-year': 'iso-week-year',
  'week-date': 'iso-week-date',
  'nice-short': 'nice',
  'nice-short-24': 'nice-24',
  mdy: 'numeric-us',
  dmy: 'numeric-uk',
  ymd: 'numeric',
  'yyyy/mm/dd': 'numeric',
  'mm/dd/yyyy': 'numeric-us',
  'dd/mm/yyyy': 'numeric-uk',
  'little-endian': 'numeric-uk',
  'big-endian': 'numeric',
  'day-nice': 'nice-day'
}
Object.keys(aliases).forEach((k) => (format[k] = format[aliases[k]]))

// unknown tokens are quiet by default, like other spacetime warnings
const warn = (s: Spacetime, key: string): void => {
  if (s.silent === false) {
    console.warn(`Spacetime: unknown format '${key}'`) // eslint-disable-line no-console
  }
}

// (usually a string, but .format('json') returns an object)
const printFormat = (s: Spacetime, str = '', overrides?: Record<string, Formatter>) => {
  //don't print anything if it's an invalid date
  if (s.isValid() !== true) {
    return ''
  }
  const formats = overrides ? { ...format, ...overrides } : format
  //support .format('month')
  if (formats.hasOwnProperty(str)) {
    let out: any = formats[str](s) ?? ''
    if (str !== 'json') {
      out = String(out)
      if (str.toLowerCase() !== 'ampm') {
        out = applyCaseFormat(out)
      }
    }
    return out
  }
  //support '{hour}:{minute}' notation
  if (str.indexOf('{') !== -1) {
    // Consume unmatched sections through the line ending to avoid repeated scans.
    const sections = /\{(.[^}\r\n\u2028\u2029]*)(\})?/g
    str = str.replace(sections, (section, fmt, closing) => {
      if (!closing) {
        return section
      }
      fmt = fmt.trim()
      if (fmt !== 'AMPM') {
        fmt = fmt.toLowerCase()
      }
      if (formats.hasOwnProperty(fmt)) {
        const out = String(formats[fmt](s))
        if (fmt.toLowerCase() !== 'ampm') {
          return applyCaseFormat(out)
        }
        return out
      }
      warn(s, fmt)
      return ''
    })
    return str
  }
  if (str !== '') {
    warn(s, str)
  }
  return s.format('iso-short')
}
export default printFormat
