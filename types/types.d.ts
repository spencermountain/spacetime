import type { TemporalInput, TemporalResult } from './temporal-interop.js'
import type { TimeUnit, Format, I18nOptions } from './constraints.js'

/** a date/timezone object */
export interface Spacetime {
  /**
   * @deprecated use toNativeDate. This is an implementation detail that was not intended for external use
   * @returns the date as a native date object
   */
  d: Date

  /** @returns epoch in milliseconds */
  epoch: number

  /** @returns whether warnings are enabled */
  silent: boolean

  /** @returns the timezone tz database name, eg, 'america/denver'  */
  tz: string

  /** @returns the tz database nameset  */
  timezones: TimezoneSet

  /** move to a new timezone, but at this same moment. Accepts an IANA code or abbreviation */
  goto: (target: string | null) => Spacetime

  /** @returns a copy of this object, with no references to the original */
  clone: () => Spacetime

  /**
   * @deprecated use toNativeDate()
   * @returns the native Date object at the same epoch
   */
  toLocalDate(): Date

  /** @returns the native Date object at the same epoch */
  toNativeDate(): Date

  /**
   * Return a Temporal.ZonedDateTime at the same instant and timezone, with millisecond precision.
   * Returns null for an invalid date when Temporal is available.
   * @throws {Error} If globalThis.Temporal is unavailable, including for invalid dates.
   */
  toTemporal(): TemporalResult | null

  /** @returns a bunch of meta-data about your current timezone  */
  timezone(): TimezoneMeta
  /** swap the timezone, but keep the same date-time (if possible) */
  timezone(tz: String): Spacetime

  /** output nicely-formatted strings */
  format(format: 'json'): Json
  format(format?: Format): string

  /** output formatted string using unix formatting code (yyyy.MM.dd h:mm a) */
  unixFmt: (format: string) => string

  /** move to the first millisecond of the day, week, month, year, etc. */
  startOf: (unit: TimeUnit) => Spacetime

  /** move to the last millisecond of the day, week, month, year, etc. */
  endOf: (unit: TimeUnit) => Spacetime

  /** increment the time by a number and unit - like an hour, minute, day, or year */
  add: (value: number, unit: TimeUnit) => Spacetime

  /** decrease the time by a number and unit - like an hour, minute, day, or year */
  subtract: (value: number, unit: TimeUnit) => Spacetime

  /** alias of add() */
  plus: (value: number, unit: TimeUnit) => Spacetime

  /** alias of subtract() */
  minus: (value: number, unit: TimeUnit) => Spacetime

  /** go to the beginning of the next unit */
  next: (unit: TimeUnit) => Spacetime

  /** round to either current, or +1 of this unit */
  nearest: (unit: TimeUnit) => Spacetime

  /** round to either current, or +1 of this unit */
  round: (unit: TimeUnit) => Spacetime

  /** round up to the start of the next unit - unchanged if already at the start of one */
  ceil: (unit: TimeUnit) => Spacetime

  /** round down to the start of this unit (alias of startOf) */
  floor: (unit: TimeUnit) => Spacetime

  /** list all dates up to a certain time */
  every: (unit: Spacetime | string | TimeUnit, end: Spacetime | string | number | TimeUnit, stepCount?: number) => Spacetime[]

  /** list all dates up to a certain time */
  each: (unit: Spacetime | string | TimeUnit, end: Spacetime | string | number | TimeUnit, stepCount?: number) => Spacetime[]

  /** go to the beginning of the previous unit */
  last: (unit: TimeUnit) => Spacetime

  /** pass-in a spacetime object or date input and see if it takes-place after your spacetime date/time */
  isAfter: (date: Spacetime | ParsableDate) => boolean

  /** pass-in a spacetime object or date input and see if it takes-place before your spacetime date/time */
  isBefore: (date: Spacetime | ParsableDate) => boolean

  /** is this date on the exact same millisecond as another */
  isEqual: (date: Spacetime | ParsableDate) => boolean

  /** is this date between these start and end dates? */
  isBetween: (start: Spacetime | ParsableDate, end: Spacetime | ParsableDate, isInclusive?: boolean) => boolean

  /** detect if two date/times are the same day, week, or year, etc */
  isSame: (
    date: Spacetime | ParsableDate | TimeUnit,
    unit: Spacetime | ParsableDate | TimeUnit,
    tzSensitive?: boolean
  ) => boolean | null

  /** given a date and a unit, count how many of them you'd need to make the dates equal */
  diff(value: Spacetime | ParsableDate, unit: TimeUnit): number

  /** given a date, count how many of various units to make the dates equal */
  diff(value: Spacetime | ParsableDate): Diff

  /** create the human-readable diff between the two dates */
  since(value?: Spacetime | ParsableDate): Since

  /** create the human-readable diff between the two dates */
  from(value: Spacetime | ParsableDate): Since

  /** create the human-readable diff between now and this date */
  fromNow(): Since

  /** change to a new date */
  set(date: ParsableDate, timezone?: string): Spacetime

  /** does this time exist on the gregorian/javascript calendar? */
  isValid: () => boolean

  /** which decade is it? */
  decade(): number
  /** set the current decade */
  decade(decade: string | number): Spacetime

  /** which century is it? */
  century(): number
  /** set the current century */
  century(century: string | number): Spacetime

  /** which millenium is it? */
  millenium(): number
  /** set the current millenium */
  millenium(millenium: string | number): Spacetime

  /** which millennium is it? */
  millennium(): number
  /** set the current millennium */
  millennium(millennium: string | number): Spacetime

  /** pretty-print the date to the console, for nicer debugging */
  log: () => Spacetime

  /** pretty-print the full-date to the console, for nice debugging */
  logYear: () => Spacetime

  /** pretty-print the date, time, and timezone to the console, for nicer debugging */
  debug: () => Spacetime

  /** return all date units as a key-value map */
  json(): Json
  /** set the date via JSON object */
  json(obj: DateFields & {
    day?: number | string
    decade?: number | string
    century?: number | string
  }): Spacetime

  /** Between 0-1, how far the moment lands between the start and end of the day/week/month/year. */
  progress: {
    (): Progress
    (unit: string): number
  }

  /** is the current year a leap year? */
  leapYear: () => boolean

  /** is daylight-savings-time activated right now, for this timezone? */
  isDST: () => boolean

  /** is daylight-savings-time activated right now, for this timezone? */
  inDST: () => boolean

  /** does this timezone ever use daylight-savings */
  hasDST: () => boolean

  /** the current, DST-aware time-difference from UTC, in hours */
  offset: () => number

  /** what hemisphere is it?  */
  hemisphere: () => string

  /** checks if the current time is between 8am and 10pm */
  isAwake: () => boolean

  /** checks if the current time is between 10pm and 8am */
  isAsleep: () => boolean

  /** get the current number of milliseconds (0-999) */
  millisecond(): number
  /** set the current number of milliseconds (0-999) */
  millisecond(value: number | string): Spacetime

  /** alias of millisecond() */
  milliseconds(): number
  milliseconds(value: number | string): Spacetime

  /** get the current number of seconds (0-59) */
  second(): number
  /** set the current number of seconds (0-59) */
  second(value: number | string, goForward?: boolean): Spacetime

  /** get the ISO-8601 week-year that .week() belongs to. It differs from .year() for up to three days at each end of the year */
  weekYear(): number
  /** move to the same ISO week and weekday in another week-year. A 53rd week becomes the 52nd when that year has no week 53 */
  weekYear(value: number | string): Spacetime
  /** get the US-style week-year that .usWeek() belongs to. The last days of December can belong to the next year */
  usWeekYear(): number
  /** move to the same US week and weekday in another week-year */
  usWeekYear(value: number | string): Spacetime

  /** alias of second() */
  seconds(): number
  seconds(value: number | string, goForward?: boolean): Spacetime

  /** get the current number of minutes (0-59) */
  minute(): number
  /** set the current number of minutes (0-59) */
  minute(value: number | string, goForward?: boolean): Spacetime

  /** alias of minute() */
  minutes(): number
  minutes(value: number | string, goForward?: boolean): Spacetime

  /** get the current hour, in 24 time (0-23). */
  hour(): number
  /** set the current hour, in 24 time (0-23). also accepts/parses '3pm' */
  hour(value: number | string, goForward?: boolean): Spacetime

  /** alias of hour() */
  hours(): number
  hours(value: number | string, goForward?: boolean): Spacetime

  /** get the current hour, in 12-hour format (0-11). */
  hour12(): number
  /** set the current hour, in 12-hour format (0-11). also accepts/parses '3pm' */
  hour12(value: number | string, goForward?: boolean): Spacetime

  /** alias of hour12() */
  h12(): number
  h12(value: number | string, goForward?: boolean): Spacetime

  /** alias of hour() */
  hour24(): number
  hour24(value: number | string, goForward?: boolean): Spacetime

  /** alias of hour() */
  h24(): number
  h24(value: number | string, goForward?: boolean): Spacetime

  /** get the date/time as ISO 8601*/
  iso(): string
  /** set the date/time/offset from a ISO 8601 string */
  iso(iso: string): Spacetime

  /** get the date/time as an extended ISO 8601 string (RFC 9557)*/
  isoFull(): string
  /** set the date/time/offset from an extended ISO 8601 string (RFC 9557)*/
  isoFull(iso: string): Spacetime

  /** get the day-number of the month (1- max31) */
  date(): number
  /** set the day-number of the month (1- max31) */
  date(value: number | string, goForward?: boolean): Spacetime

  /** get the zero-based month-number (0-11). */
  month(): number
  /** set the zero-based month-number (0-11). Also accepts 'June', or 'oct'. */
  month(value: string | number, goForward?: boolean): Spacetime

  /** get the 4-digit year as an integer */
  year(): number
  /** set the 4-digit year as an integer */
  year(value: number | string): Spacetime

  /** get a formatted, 12-hour time, like '11:30pm' */
  time(): string
  /** set a formatted, 12-hour time, like '11:30pm' */
  time(value: string, goForward?: boolean): Spacetime

  /** get the ISO-8601 week-number of the year (1-53). Weeks start on Monday, and week 1 contains January 4th */
  week(): number
  /** set the ISO-8601 week-number of the year (1-53) */
  week(value: number | string, goForward?: boolean): Spacetime

  /** get the US-style week-number of the year (1-53), like moment. Weeks start on Sunday, and the week containing January 1st is week 1 */
  usWeek(): number
  /** set the US-style week-number of the year (1-53) */
  usWeek(value: number | string, goForward?: boolean): Spacetime

  /** get the fiscal-quarter (1-4) */
  quarter(): number
  /** set the fiscal-quarter (1-4). also accepts 'q1'..'q4' */
  quarter(value: number | string, goForward?: boolean): Spacetime

  /** get the name of the season, spring/summer/fall/autumn/winter */
  season(): string
  /** set the name of the season, spring/summer/fall/autumn/winter */
  season(value: string, goForward?: boolean): Spacetime

  /** get the era, 'BC' or 'AD' */
  era(): 'BC' | 'AD'
  /** set the era, 'BC' or 'AD' (flips the year between positive and negative) */
  era(value: 'BC' | 'AD' | 'bc' | 'ad'): Spacetime

  /** get the hour + minute in decimal form, so '3:30am' is 3.5 */
  hourFloat(): number
  /** set the hour + minute in decimal form, so '3:30am' is 3.5 */
  hourFloat(value: number, goForward?: boolean): Spacetime

  /** get the day of the week as an integer, starting on sunday (day-0) */
  day(): number
  /** set the day of the week as an integer, starting on sunday (day-0). Also accepts names like 'wednesday', or 'thurs' */
  day(value: number | string, goForward?: boolean): Spacetime

  /** alias of day() */
  days(): number
  days(value: number | string, goForward?: boolean): Spacetime

  /** get the day of the week as lower-case string */
  dayName(): string
  /** set the day of the week */
  dayName(value: string, goForward?: boolean): Spacetime

  /** get the day as an integer 1-365 */
  dayOfYear(): number
  /** set the day of the year */
  dayOfYear(value: number | string, goForward?: boolean): Spacetime

  /** get whether the time is am or pm */
  ampm(): string
  /** set whether the time is am or pm */
  ampm(value: string, goForward?: boolean): Spacetime

  /** get number of seconds since Jan 1 1970 */
  epochSeconds(): number | null
  /** set the time, using seconds since Jan 1 1970 */
  epochSeconds(value: number | string): Spacetime

  /** get the general time-of-day, like 'afternoon' */
  dayTime(): string
  /** set the general time-of-day, like 'afternoon' */
  dayTime(value: string, goForward?: boolean): Spacetime

  /** get the current month as a string, like 'april' */
  monthName(): string
  /** set the current month as a string, like 'april' */
  monthName(value: string, goForward?: boolean): Spacetime

  /** the day number, between 0-6, that the week starts on. (Sunday is 0).  Also accepts 'sunday' */
  weekStart(value: number | string): Spacetime

  /** returns the amount of days the current month has (December => 31, June => 30, ...) */
  daysInMonth: () => number

  /** format dates using non-english words */
  i18n: (newWords: I18nOptions) => Spacetime
}

export interface TimezoneMeta {
  /** local times of this year's changes, like '03/14:02'. A side is '' when the year only has the other change */
  change?: { start: string; back: string }
  current: { offset: number; isDST: boolean }
  default_offset: number
  display: string
  hasDst: boolean
  hemisphere: string
  name: string
}

export interface Progress {
  /** Progress of value from 0-1 */
  millennium: number
  /** Progress of value from 0-1 */
  century: number
  /** Progress of value from 0-1 */
  decade: number
  /** Progress of value from 0-1 */
  day: number
  /** Progress of value from 0-1 */
  hour: number
  /** Progress of value from 0-1 */
  minute: number
  /** Progress of value from 0-1 */
  month: number
  /** Progress of value from 0-1 */
  quarter: number
  /** Progress of value from 0-1 */
  quarterHour: number
  /** Progress of value from 0-1 */
  season: number
  /** Progress of value from 0-1 */
  week: number
  /** Progress of value from 0-1 */
  year: number
}

export interface Diff {
  days: number
  hours: number
  milliseconds: number
  minutes: number
  months: number
  seconds: number
  weeks: number
  years: number
  quarters: number
}

export interface Since {
  diff: Diff
  rounded: string
  qualified: string
  precise: string
  abbreviated: string[]
  iso: string
  direction: 'past' | 'present' | 'future'
}

/** set where the key is tz database name in lowercase, eg, 'america/denver' */
export interface TimezoneSet {
  [key: string]: {
    offset: number
    hem: string
    dst?: string
  }
}

/** a date as key-value fields, eg { year: 2019, month: 'june', date: 1 }. Omitted fields keep their current value */
export interface DateFields {
  year?: number | string
  month?: number | string
  date?: number | string
  hour?: number | string
  minute?: number | string
  second?: number | string
  millisecond?: number | string
  timezone?: string
}

/** what .json() returns: every calendar field, plus the offset and timezone */
export interface Json extends DateFields {
  year: number
  month: number
  date: number
  hour: number
  minute: number
  second: number
  millisecond: number
  century: number
  decade: number
  day: number
  offset: number
  timezone: string
}

export type ParsableDate =
  | Spacetime
  | Date
  | number
  | Array<number | string>
  | string
  | (DateFields & { tz?: string })
  | { epoch: number | null; tz?: string }
  | { epoch: number | null; timezone?: string }
  | TemporalInput
