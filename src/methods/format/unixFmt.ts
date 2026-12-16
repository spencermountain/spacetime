import { formatTimezone, zeroPad as pad } from '../../fns.ts'
import type { Spacetime } from '../../types/index.ts'
//parse this insane unix-time-templating thing, from the 19th century
//http://unicode.org/reports/tr35/tr35-25.html#Date_Format_Patterns

const fraction = (s: Spacetime, n: number): string => {
  return pad(s.millisecond(), 3).padEnd(n, '0').slice(0, n)
}

const yearWidth = (s: Spacetime, n: number): string => {
  const year = s.year()
  return (year < 0 ? '-' : '') + pad(Math.abs(year), n)
}

//time-symbols we support
const mapping: Record<string, (s: Spacetime) => string | number> = {
  G: (s: Spacetime) => s.era(),
  GG: (s: Spacetime) => s.era(),
  GGG: (s: Spacetime) => s.era(),
  GGGG: (s: Spacetime) => (s.era() === 'AD' ? 'Anno Domini' : 'Before Christ'),
  //year
  y: (s: Spacetime) => s.year(),
  yy: (s: Spacetime) => {
    //last two digits
    return pad(Math.abs(s.year()) % 100)
  },
  yyy: (s: Spacetime) => yearWidth(s, 3),
  yyyy: (s: Spacetime) => yearWidth(s, 4),
  yyyyy: (s: Spacetime) => yearWidth(s, 5),
  // u: (s) => {},//extended non-gregorian years

  //quarter
  Q: (s: Spacetime) => s.quarter(),
  QQ: (s: Spacetime) => s.quarter(),
  QQQ: (s: Spacetime) => s.quarter(),
  QQQQ: (s: Spacetime) => s.quarter(),

  //month
  M: (s: Spacetime) => s.month() + 1,
  MM: (s: Spacetime) => pad(s.month() + 1),
  MMM: (s: Spacetime) => s.format('month-short'),
  MMMM: (s: Spacetime) => s.format('month'),

  //week
  w: (s: Spacetime) => s.week(),
  ww: (s: Spacetime) => pad(s.week()),
  //iso week (same as w)
  W: (s: Spacetime) => s.week(),
  WW: (s: Spacetime) => pad(s.week()),

  //date of month
  d: (s: Spacetime) => s.date(),
  dd: (s: Spacetime) => pad(s.date()),
  //date of year
  D: (s: Spacetime) => s.dayOfYear(),
  DD: (s: Spacetime) => pad(s.dayOfYear()),
  DDD: (s: Spacetime) => pad(s.dayOfYear(), 3),

  // F: (s) => {},//date of week in month
  // g: (s) => {},//modified julian day

  //day
  E: (s: Spacetime) => s.format('day-short'),
  EE: (s: Spacetime) => s.format('day-short'),
  EEE: (s: Spacetime) => s.format('day-short'),
  EEEE: (s: Spacetime) => s.format('day'),
  EEEEE: (s: Spacetime) => s.format('day')[0],
  e: (s: Spacetime) => s.day(),
  ee: (s: Spacetime) => s.day(),
  eee: (s: Spacetime) => s.format('day-short'),
  eeee: (s: Spacetime) => s.format('day'),
  eeeee: (s: Spacetime) => s.format('day')[0],

  //am/pm
  a: (s: Spacetime) => s.ampm().toUpperCase(),
  aa: (s: Spacetime) => s.ampm().toUpperCase(),
  aaa: (s: Spacetime) => s.ampm().toUpperCase(),
  aaaa: (s: Spacetime) => s.ampm().toUpperCase(),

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
  ZZZZ: (s: Spacetime) => formatTimezone(s.timezone().current.offset, ':')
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
addAlias('q', 'Q', 4)
addAlias('L', 'M', 4)
addAlias('Y', 'y', 4)
addAlias('c', 'e', 4)
addAlias('v', 'z', 4)
addAlias('V', 'Z', 4)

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
  return arr
}

const unixFmt = (s: Spacetime, str: string): string => {
  let arr = str.split('')
  // support character escaping
  arr = escapeChars(arr)
  //combine 'yyyy' as string.
  arr = combineRepeated(arr)
  return arr.reduce((txt, c) => {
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
export default unixFmt
