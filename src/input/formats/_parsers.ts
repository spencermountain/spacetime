import monthLengths from '../../data/monthLengths.ts'
import parseTime from './parseTime.ts'
import { isLeapYear } from '../../fns.ts'
import { mapping } from '../../data/months.ts'
import type { DateParts } from '../../types/index.ts'

/** what a parser needs to know about the instance it is parsing for */
export interface ParseContext {
  _today: DateParts
  british?: boolean
}

/** the result of parsing a date-string. The caller applies it to an instance. */
export interface ParsedDate {
  /** calendar fields to walk to (already validated) */
  parts?: DateParts
  /** time-of-day, for parseTime(). '' means start-of-day; absent means leave the clock alone */
  time?: string
  /** an ISO offset, like '+0100' or 'Z' */
  offset?: string
  /** an IANA zone, from a trailing '[Europe/Berlin]' */
  timezone?: string
  quarter?: string
  season?: string
}

/** a date-string parsing template. parse() is pure, and returns null for an invalid date */
export interface Parser {
  reg: RegExp
  parse: (m: RegExpMatchArray, ctx: ParseContext) => ParsedDate | null
}

//given a month, return whether day number exists in it
const validate = (obj: DateParts): boolean => {
  //invalid values
  if (monthLengths.hasOwnProperty(obj.month) !== true || obj.date < 1) {
    return false
  }
  //support leap-year in february
  if (obj.month === 1) {
    if (isLeapYear(obj.year) && obj.date <= 29) {
      return true
    } else {
      return obj.date <= 28
    }
  }
  //is this date too-big for this month?
  const max = monthLengths[obj.month] || 0
  if (obj.date <= max) {
    return true
  }
  return false
}

// the calendar date of an iso week-date, like 2017-W14-1 → april 3rd 2017. null when the year has no such week
const fromWeekDate = (year: number, week: number, weekday: number): DateParts | null => {
  if (week < 1 || week > 53 || weekday < 1 || weekday > 7) {
    return null
  }
  const jan1 = new Date(0)
  jan1.setUTCFullYear(year, 0, 1)
  const dow = jan1.getUTCDay()
  // only years starting thursday, or wednesday in a leap year, have 53 weeks
  if (week === 53 && dow !== 4 && (dow !== 3 || isLeapYear(year) === false)) {
    return null
  }
  // week 1 holds jan 4th - walk back to its monday, then forward
  const jan4 = new Date(0)
  jan4.setUTCFullYear(year, 0, 4)
  const monday = 4 - ((jan4.getUTCDay() || 7) - 1)
  const d = new Date(0)
  d.setUTCFullYear(year, 0, monday + (week - 1) * 7 + (weekday - 1))
  return { year: d.getUTCFullYear(), month: d.getUTCMonth(), date: d.getUTCDate() }
}

//shrink a too-big date to fit its month - eg. feb 29 → feb 28 in a non-leap year
const clampDate = (obj: DateParts): number => {
  let max = monthLengths[obj.month] || 31
  if (obj.month === 1 && isLeapYear(obj.year)) {
    max = 29
  }
  return Math.min(obj.date, max)
}

const parseYear = (str: string = '', today?: DateParts): number => {
  str = str.trim()
  // Two-digit years share the '86 shorthand's century cutoff.
  if (/^'?[0-9][0-9]$/.test(str) === true) {
    const num = Number(str.replace(/'/, ''))
    if (num > 50) {
      return 1900 + num
    }
    return 2000 + num
  }
  const year = parseInt(str, 10)
  if (!Number.isNaN(year)) {
    return year
  }
  // use options.today or the current year only when no year was supplied
  return today?.year ?? new Date().getFullYear()
}

const parseMonth = function (str: string): number {
  const months = mapping()
  str = str.toLowerCase().trim()
  if (str === 'sept') {
    return months.sep
  }
  return months[str]
}

const parseTz = function (str: string): string {
  str = str.trim()
  str = str.replace(/[[\]]/g, '')
  return str
}

// a time that ends in 'gmt' - like Date.toUTCString() gives - is at a zero offset
const gmtOffset = (time: string = ''): string | undefined => {
  if (/gmt$/i.test(time.trim())) {
    return '+00:00'
  }
  return undefined
}

export { parseTime, parseYear, parseMonth, validate, parseTz, clampDate, fromWeekDate, gmtOffset }
