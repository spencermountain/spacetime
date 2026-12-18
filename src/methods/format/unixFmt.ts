import { formatTimezone, zeroPad as pad, ordinal } from '../../fns.ts'
import { dayPeriod, presets } from './_unixPresets.ts'
import type { Spacetime } from '../../types/index.ts'
//parse this insane unix-time-templating thing, from the 19th century
//http://unicode.org/reports/tr35/tr35-25.html#Date_Format_Patterns

const fraction = (s: Spacetime, n: number): string => {
  return pad(s.millisecond(), 3).padEnd(n, '0').slice(0, n)
}

// iso-style offsets: X uses 'Z' for utc, x never does
const isoOffset = (s: Spacetime, delimiter: string, useZ: boolean): string => {
  const offset = s.timezone().current.offset
  if (useZ && !offset) {
    return 'Z'
  }
  return formatTimezone(offset, delimiter)
}
// 'GMT-4', 'GMT+5:30', or 'GMT' for utc
const gmtOffset = (s: Spacetime, long: boolean): string => {
  const offset = s.timezone().current.offset
  if (!offset) {
    return 'GMT'
  }
  if (long) {
    return 'GMT' + formatTimezone(offset, ':')
  }
  const str = formatTimezone(offset, ':') // '-04:00'
  const hours = String(Number(str.slice(1, 3)))
  const minutes = str.slice(4) === '00' ? '' : str.slice(3)
  return 'GMT' + str[0] + hours + minutes
}

const eraName = (s: Spacetime): string => {
  if (s.era() === 'AD') {
    return 'Anno Domini'
  }
  return 'Before Christ'
}

// a year padded to n digits, keeping any minus sign
const signedPad = (year: number, n: number): string => {
  if (year < 0) {
    return '-' + pad(Math.abs(year), n)
  }
  return pad(year, n)
}
const yearWidth = (s: Spacetime, n: number): string => signedPad(s.year(), n)

//time-symbols we support
const mapping: Record<string, (s: Spacetime) => string | number> = {
  G: (s: Spacetime) => s.era(),
  GG: (s: Spacetime) => s.era(),
  GGG: (s: Spacetime) => s.era(),
  GGGG: (s: Spacetime) => eraName(s),
  GGGGG: (s: Spacetime) => s.era()[0],
  //year
  y: (s: Spacetime) => s.year(),
  yy: (s: Spacetime) => {
    //last two digits
    return pad(Math.abs(s.year()) % 100)
  },
  yyy: (s: Spacetime) => yearWidth(s, 3),
  yyyy: (s: Spacetime) => yearWidth(s, 4),
  yyyyy: (s: Spacetime) => yearWidth(s, 5),
  yyyyyy: (s: Spacetime) => yearWidth(s, 6),
  // iso week-year, like date-fns R and luxon kkkk - date-fns pads R but never truncates it
  R: (s: Spacetime) => s.weekYear(),
  RR: (s: Spacetime) => signedPad(s.weekYear(), 2),
  RRR: (s: Spacetime) => signedPad(s.weekYear(), 3),
  RRRR: (s: Spacetime) => signedPad(s.weekYear(), 4),
  kkkk: (s: Spacetime) => signedPad(s.weekYear(), 4),
  // us week-year, like moment gggg and luxon ii
  gg: (s: Spacetime) => pad(Math.abs(s.usWeekYear()) % 100),
  gggg: (s: Spacetime) => s.usWeekYear(),
  ii: (s: Spacetime) => pad(Math.abs(s.usWeekYear()) % 100),

  //quarter
  Q: (s: Spacetime) => s.quarter(),
  QQ: (s: Spacetime) => s.quarter(),
  QQQ: (s: Spacetime) => 'Q' + s.quarter(),
  QQQQ: (s: Spacetime) => ordinal(s.quarter()) + ' quarter',
  QQQQQ: (s: Spacetime) => s.quarter(),

  //month
  M: (s: Spacetime) => s.month() + 1,
  MM: (s: Spacetime) => pad(s.month() + 1),
  MMM: (s: Spacetime) => s.format('month-short'),
  MMMM: (s: Spacetime) => s.format('month'),
  MMMMM: (s: Spacetime) => s.format('month')[0],

  //week of year, like moment
  w: (s: Spacetime) => s.usWeek(),
  ww: (s: Spacetime) => pad(s.usWeek()),
  //iso week
  W: (s: Spacetime) => s.week(),
  WW: (s: Spacetime) => pad(s.week()),
  // date-fns calls the iso week I, luxon calls the local week n
  I: (s: Spacetime) => s.week(),
  II: (s: Spacetime) => pad(s.week()),
  n: (s: Spacetime) => s.usWeek(),
  nn: (s: Spacetime) => pad(s.usWeek()),

  //date of month
  d: (s: Spacetime) => s.date(),
  dd: (s: Spacetime) => pad(s.date()),
  // moment-style weekday names
  ddd: (s: Spacetime) => s.format('day-short'),
  dddd: (s: Spacetime) => s.format('day'),
  //date of year
  D: (s: Spacetime) => s.dayOfYear(),
  DD: (s: Spacetime) => pad(s.dayOfYear()),
  DDD: (s: Spacetime) => pad(s.dayOfYear(), 3),
  DDDD: (s: Spacetime) => pad(s.dayOfYear(), 3),

  // g: (s) => {},//modified julian day

  //day
  E: (s: Spacetime) => s.format('day-short'),
  EE: (s: Spacetime) => s.format('day-short'),
  EEE: (s: Spacetime) => s.format('day-short'),
  EEEE: (s: Spacetime) => s.format('day'),
  EEEEE: (s: Spacetime) => s.format('day')[0],
  EEEEEE: (s: Spacetime) => s.format('day').slice(0, 2),
  e: (s: Spacetime) => s.day(),
  ee: (s: Spacetime) => s.day(),
  eee: (s: Spacetime) => s.format('day-short'),
  eeee: (s: Spacetime) => s.format('day'),
  eeeee: (s: Spacetime) => s.format('day')[0],
  eeeeee: (s: Spacetime) => s.format('day').slice(0, 2),
  // iso weekday number, monday is 1 and sunday is 7 - ii is the luxon week-year, above
  i: (s: Spacetime) => s.day() || 7,
  iii: (s: Spacetime) => s.format('day-short'),
  iiii: (s: Spacetime) => s.format('day'),
  iiiii: (s: Spacetime) => s.format('day')[0],
  iiiiii: (s: Spacetime) => s.format('day').slice(0, 2),

  //am/pm
  a: (s: Spacetime) => s.ampm().toUpperCase(),
  aa: (s: Spacetime) => s.ampm().toUpperCase(),
  aaa: (s: Spacetime) => s.ampm().toUpperCase(),
  aaaa: (s: Spacetime) => s.ampm().toUpperCase(),
  aaaaa: (s: Spacetime) => s.ampm()[0],
  // day periods - 'noon', 'midnight', or 'in the afternoon'

  //hour
  h: (s: Spacetime) => s.h12(),
  hh: (s: Spacetime) => pad(s.h12()),
  H: (s: Spacetime) => s.hour(),
  HH: (s: Spacetime) => pad(s.hour()),
  //hour 1-24 (midnight is 24)
  k: (s: Spacetime) => s.hour() || 24,
  kk: (s: Spacetime) => pad(s.hour() || 24),
  //hour 0-11 (noon is 0)
  K: (s: Spacetime) => s.hour() % 12,
  KK: (s: Spacetime) => pad(s.hour() % 12),
  // j: (s) => {},//weird hour format

  m: (s: Spacetime) => s.minute(),
  mm: (s: Spacetime) => pad(s.minute()),
  s: (s: Spacetime) => s.second(),
  ss: (s: Spacetime) => pad(s.second()),

  //fraction of a second, truncated to the number of letters
  S: (s: Spacetime) => fraction(s, 1),
  SS: (s: Spacetime) => fraction(s, 2),
  SSS: (s: Spacetime) => fraction(s, 3),
  SSSS: (s: Spacetime) => fraction(s, 4),
  //milliseconds in the day
  A: (s: Spacetime) => ((s.hour() * 60 + s.minute()) * 60 + s.second()) * 1000 + s.millisecond(),
  //timezone
  z: (s: Spacetime) => s.timezone().name,
  zz: (s: Spacetime) => s.timezone().name,
  zzz: (s: Spacetime) => s.timezone().name,
  zzzz: (s: Spacetime) => s.timezone().name,
  Z: (s: Spacetime) => formatTimezone(s.timezone().current.offset),
  ZZ: (s: Spacetime) => formatTimezone(s.timezone().current.offset),
  ZZZ: (s: Spacetime) => formatTimezone(s.timezone().current.offset),
  ZZZZ: (s: Spacetime) => formatTimezone(s.timezone().current.offset, ':'),
  //single X and x are epochs, like moment
  X: (s: Spacetime) => Math.floor(s.epoch / 1000),
  x: (s: Spacetime) => s.epoch,
  //repeated X and x are iso offsets, like the unicode spec - 'Z' for utc, or never
  XX: (s: Spacetime) => isoOffset(s, '', true),
  XXX: (s: Spacetime) => isoOffset(s, ':', true),
  xx: (s: Spacetime) => isoOffset(s, '', false),
  xxx: (s: Spacetime) => isoOffset(s, ':', false),
  // offsets with seconds are the same as without
  XXXX: (s: Spacetime) => isoOffset(s, '', true),
  XXXXX: (s: Spacetime) => isoOffset(s, ':', true),
  xxxx: (s: Spacetime) => isoOffset(s, '', false),
  xxxxx: (s: Spacetime) => isoOffset(s, ':', false),
  //localized gmt offset
  O: (s: Spacetime) => gmtOffset(s, false),
  OOOO: (s: Spacetime) => gmtOffset(s, true)
}

const addAlias = (char: string, to: string, n: number): void => {
  let name = char
  let toName = to
  for (let i = 0; i < n; i += 1) {
    mapping[name] = mapping[toName]
    name += char
    toName += to
  }
}
addAlias('q', 'Q', 5)
addAlias('N', 'G', 5) // moment era
addAlias('L', 'M', 5)
addAlias('Y', 'y', 6)
addAlias('c', 'e', 6)
addAlias('v', 'z', 4)
addAlias('V', 'Z', 4)
// day periods, b and B, in every width
for (let i = 1; i <= 4; i += 1) {
  mapping['b'.repeat(i)] = (s: Spacetime) => dayPeriod(s, false)
  mapping['B'.repeat(i)] = (s: Spacetime) => dayPeriod(s, true)
}
// u is the extended year, like y - but padded to the number of letters and never truncated
for (let i = 1; i <= 6; i += 1) {
  mapping['u'.repeat(i)] = (s: Spacetime) => yearWidth(s, i)
}
// longer fractions of a second
for (let i = 5; i <= 9; i += 1) {
  mapping['S'.repeat(i)] = (s: Spacetime) => fraction(s, i)
}

// support unix-style escaping with ' character
const escapeChars = function (arr: string[]): string[] {
  for (let i = 0; i < arr.length; i += 1) {
    if (arr[i] === `'`) {
      // greedy-search for next apostrophe
      for (let o = i + 1; o < arr.length; o += 1) {
        if (arr[o]) {
          arr[i] += arr[o]
        }
        if (arr[o] === `'` && o > i + 1 && arr[o + 1] === `'`) {
          arr[o] = null
          arr[o + 1] = null
          o += 1
          continue
        }
        if (arr[o] === `'`) {
          arr[o] = null
          break
        }
        arr[o] = null
      }
    }
  }
  return arr.filter((ch) => ch)
}

//combine consecutive chars, like 'yyyy' as one.
const combineRepeated = function (arr: string[]): string[] {
  for (let i = 0; i < arr.length; i += 1) {
    const c = arr[i]
    if (c === null) {
      continue
    }
    // greedy-forward
    for (let o = i + 1; o < arr.length; o += 1) {
      if (arr[o] === c) {
        arr[i] += arr[o]
        arr[o] = null
      } else {
        break
      }
    }
  }
  // '' means one apostrophe
  arr = arr.filter((ch) => ch)
  arr = arr.map((str) => {
    if (str === `''`) {
      str = `'`
    }
    return str
  })
  // date-fns joins a 'P' date and a 'p' time, like 'PPpp', into one preset
  for (let i = 0; i < arr.length - 1; i += 1) {
    if (/^P+$/.test(arr[i]) && /^p+$/.test(arr[i + 1])) {
      arr[i] += arr[i + 1]
      arr.splice(i + 1, 1)
    }
  }
  return arr
}

const unixFmt = (s: Spacetime, str: string): string => {
  let arr = str.split('')
  // support character escaping
  arr = escapeChars(arr)
  //combine 'yyyy' as string.
  arr = combineRepeated(arr)
  return arr.reduce((txt, c, i) => {
    // an 'o' right after a number adds its ordinal suffix, like moment and date-fns - 'do' is '3rd'
    if (c === 'o' && i > 0 && mapping[arr[i - 1]] !== undefined) {
      const prev = String(mapping[arr[i - 1]](s) ?? '')
      const num = Number(prev)
      if (prev !== '' && Number.isInteger(num)) {
        return txt + ordinal(num).slice(String(num).length)
      }
    }
    if (mapping[c] !== undefined) {
      txt += mapping[c](s) ?? ''
    } else {
      // 'unescape'
      if (/^'.+'$/.test(c)) {
        c = c.slice(1, -1)
      }
      txt += c
    }
    return txt
  }, '')
}
// localized presets from date-fns (P, p) and luxon (f, F) - these format themselves with unixFmt
Object.keys(presets).forEach((k) => {
  mapping[k] = (s: Spacetime) => presets[k](s, unixFmt)
})

export default unixFmt
