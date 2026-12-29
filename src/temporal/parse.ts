import normalizeTimezone from './timezone.ts'
import parsers from '../input/formats/index.ts'
import parseTime from '../input/formats/parseTime.ts'
import { splitOffset } from '../input/formats/parseOffset.ts'
import normalize from '../input/normalize.ts'
import namedDates from '../input/named-dates.ts'
import { fields, temporal, fieldValues, asMain } from './_lib.ts'
import { isoCalendar, incomplete, warn } from '../input/temporal-calendar.ts'
import type { ParsedDate } from '../input/formats/_parsers.ts'
import type Spacetime from './spacetime.ts'
import type { DateParts } from '../types/index.ts'
import type { Input } from '../../types/temporal-types.js'

const walkTo = (s: Spacetime, input: DateParts): void => {
  // (only called while parsing a string, when the wall-clock fields are pending)
  s._pending = s._pending.with(fieldValues(input))
}

const parseOffset = (s: Spacetime, offset?: string): Spacetime => {
  if (offset) {
    offset = offset.trim().toUpperCase()
    if (offset === 'Z') {
      offset = 'UTC'
    } else {
      offset = offset.replace(/^([+-][0-9]{2})([0-9]{2})$/, '$1:$2')
      if (/^[+-][0-9]{2}$/.test(offset)) {
        offset += ':00'
      }
      // (there is no '-00:00')
      offset = offset.replace(/^-00:00$/, '+00:00')
    }
    s._tz = offset
  }
  return s
}

// set a parsed date onto an instance, as wall-clock fields
// an offset decides the moment, and a named timezone decides where it is shown
const apply = (s: Spacetime, parsed: ParsedDate, named: { tz?: string }): Spacetime => {
  if (parsed.timezone) {
    s = s.timezone(parsed.timezone)
    // read the clock at the offset for now, and move to the named timezone after
    if (/^(?:z|[+-][0-9]{2}(?::?[0-9]{2})?)$/i.test((parsed.offset || '').trim())) {
      named.tz = s._tz
      s = parseOffset(s, parsed.offset)
    }
  } else if (parsed.offset) {
    s = parseOffset(s, parsed.offset)
  }
  if (parsed.parts) {
    walkTo(s, parsed.parts)
  }
  if (parsed.quarter) {
    s = s.quarter(parsed.quarter)
  }
  if (parsed.season) {
    // the Temporal entry has no .season() yet; a TypeError here becomes an invalid date
    throw new TypeError('spacetime/temporal does not support season input')
  }
  if (parsed.time !== undefined) {
    s = parseTime(asMain(s), parsed.time) as unknown as Spacetime
  }
  return s
}

// the timezone named by an input object, which may be under 'tz' or 'timezone'
// (an instance has a .timezone() method, so only names and numeric offsets count)
const objectTimezone = (obj: object, first: 'tz' | 'timezone', second: 'tz' | 'timezone'): string | number | undefined => {
  const named = obj as { tz?: unknown; timezone?: unknown }
  const isZone = (value: unknown): value is string | number => (typeof value === 'string' && value !== '') || typeof value === 'number'
  return [named[first], named[second]].find(isZone)
}

// a timezone given beside a string is where its moment is shown
const parse = (s: Spacetime, input: Input, given = false): Spacetime => {
  const T = temporal()
  const asked = s._tz
  if (input instanceof T.ZonedDateTime) {
    s._value = isoCalendar(s, input).withTimeZone(s.tz)
  } else if (input instanceof T.Instant) {
    s._value = input.toZonedDateTimeISO(s.tz)
  } else if (input instanceof T.PlainDate || input instanceof T.PlainDateTime) {
    s._value = isoCalendar(s, input).toZonedDateTime(s.tz)
  } else if (incomplete(input, T)) {
    warn(s, 'Temporal input requires a complete date; convert it to a PlainDateTime or ZonedDateTime first')
    s.epoch = null
  } else if (input instanceof Date) {
    s.epoch = input.getTime()
  } else if (typeof input === 'number') {
    s.epoch = input
  } else if (input && typeof input === 'object' && 'epoch' in input) {
    // keep the other instance's timezone, unless we were given one
    if (!given) {
      s._tz = normalizeTimezone(objectTimezone(input, 'tz', 'timezone'), s.tz)
    }
    const other = input as Spacetime
    if (other._value instanceof T.ZonedDateTime) {
      s._value = other._value.withTimeZone(s._tz)
    } else {
      s.epoch = input.epoch
    }
  } else if (Array.isArray(input) || (input && typeof input === 'object')) {
    let obj = input
    if (Array.isArray(input)) {
      obj = Object.fromEntries(fields.map((key, i) => [key, input[i]]).filter(([, value]) => value !== undefined))
    }
    const values = { year: s.year(), month: 0, date: 1, ...s._today, ...obj }
    s._tz = normalizeTimezone(objectTimezone(values, 'timezone', 'tz'), s.tz)
    s._value = T.ZonedDateTime.from({ timeZone: s.tz, ...fieldValues(values) } as Temporal.ZonedDateTimeLike)
  } else if (typeof input === 'string' && input) {
    // Native ISO parsing preserves an explicit offset in a repeated DST hour.
    if (/^[+-]?[0-9]{4,6}-[0-9]{2}-[0-9]{2}T[^[]*\[[^[\]]+\](?:\[[^[\]]+\])?$/i.test(input)) {
      // a contradicting offset still names a moment, so use it instead of rejecting
      s._value = isoCalendar(s, T.ZonedDateTime.from(input.replace(/\[z\]/i, '[UTC]'), { offset: 'use' }))
      // '[Z]' and '[Etc/UTC]' are both 'UTC'
      s._tz = given ? asked : normalizeTimezone(s._value.timeZoneId, s.tz)
      s._value = s._value.withTimeZone(s._tz)
      return s
    }
    const str = normalize(input)
    const name = str.toLowerCase()
    if (Object.prototype.hasOwnProperty.call(namedDates, name)) {
      return namedDates[name](asMain(s)) as unknown as Spacetime
    }
    // Collect wall-clock fields before resolving a gap or repeated hour once.
    s._pending = s._value.toPlainDateTime()
    const { str: local, offset } = splitOffset(str)
    for (let i = 0; i < parsers.length; i++) {
      const match = local.match(parsers[i].reg)
      if (match) {
        const parsed = parsers[i].parse(match, s)
        if (parsed !== null) {
          parsed.offset = parsed.offset || offset
        }
        const named: { tz?: string } = {}
        const result = parsed === null ? null : apply(s, parsed, named)
        if (result && result.isValid()) {
          result._value = result._pending.toZonedDateTime(result.tz)
          result._pending = null
          // the string's own offset or timezone only sets the moment, beside a given one
          const zone = given ? asked : named.tz
          if (zone && zone !== result._tz) {
            result._value = result._value.withTimeZone(zone)
            result._tz = zone
          }
          return result
        }
      }
    }
    s.epoch = null
  } else if (input !== null && input !== undefined && input !== '') {
    s.epoch = null
  }
  return s
}

export default parse
