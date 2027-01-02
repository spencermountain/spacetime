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

type Fn = (s: Spacetime) => string | number

//time-symbols we support - one-of-a-kind widths here, runs of widths below
const mapping: Record<string, Fn> = {
  GGGG: (s) => eraName(s),
  GGGGG: (s) => s.era()[0],
  //year
  y: (s) => s.year(),
  yy: (s) => pad(Math.abs(s.year()) % 100), //last two digits
  // us week-year, like moment gggg and luxon ii
  gg: (s) => pad(Math.abs(s.usWeekYear()) % 100),
  gggg: (s) => s.usWeekYear(),
  ii: (s) => pad(Math.abs(s.usWeekYear()) % 100),
  //quarter
  QQQ: (s) => 'Q' + s.quarter(),
  QQQQ: (s) => ordinal(s.quarter()) + ' quarter',
  //month
  MMM: (s) => s.format('month-short'),
  MMMM: (s) => s.format('month'),
  MMMMM: (s) => s.format('month')[0],
  // iso weekday number, monday is 1 and sunday is 7 - ii is the luxon week-year
  i: (s) => s.day() || 7,
  //am/pm
  aaaaa: (s) => s.ampm()[0],
  //milliseconds in the day
  A: (s) => ((s.hour() * 60 + s.minute()) * 60 + s.second()) * 1000 + s.millisecond(),
  //timezone
  ZZZZ: (s) => formatTimezone(s.timezone().current.offset, ':'),
  //single X and x are epochs, like moment
  X: (s) => Math.floor(s.epoch / 1000),
  x: (s) => s.epoch,
  //localized gmt offset
  O: (s) => gmtOffset(s, false),
  OOOO: (s) => gmtOffset(s, true)
}

// one implementation for a run of widths, like 'a' through 'aaaa'
const same = (char: string, fn: Fn, from: number, to: number): void => {
  for (let i = from; i <= to; i += 1) {
    mapping[char.repeat(i)] = fn
  }
}
// a number, then its two-digit form when doubled - 'd' and 'dd'
const padded = (char: string, fn: (s: Spacetime) => number): void => {
  mapping[char] = fn
  mapping[char + char] = (s) => pad(fn(s))
}
same('G', (s) => s.era(), 1, 3)
same('Q', (s) => s.quarter(), 1, 2)
mapping.QQQQQ = mapping.Q
padded('M', (s) => s.month() + 1)
//week of year, like moment - and date-fns calls the iso week I, luxon calls the local week n
padded('w', (s) => s.usWeek())
padded('n', (s) => s.usWeek())
padded('W', (s) => s.week())
padded('I', (s) => s.week())
//date of month, and of year
padded('d', (s) => s.date())
padded('D', (s) => s.dayOfYear())
same('D', (s) => pad(s.dayOfYear(), 3), 3, 4)
//hours - k is 1-24 (midnight is 24), K is 0-11 (noon is 0)
padded('h', (s) => s.h12())
padded('H', (s) => s.hour())
padded('k', (s) => s.hour() || 24)
padded('K', (s) => s.hour() % 12)
padded('m', (s) => s.minute())
padded('s', (s) => s.second())
same('a', (s) => s.ampm().toUpperCase(), 1, 4)
same('z', (s) => s.timezone().name, 1, 4)
same('Z', (s) => formatTimezone(s.timezone().current.offset), 1, 3)
// weekday names from 3 letters up - 'Thu', 'Thursday', 'T', 'Th' - for E, e and i. c is an alias of e, below
const dayNames: Fn[] = [(s) => s.format('day-short'), (s) => s.format('day'), (s) => s.format('day')[0], (s) => s.format('day').slice(0, 2)]
for (let i = 0; i < 4; i += 1) {
  mapping['E'.repeat(i + 3)] = dayNames[i]
  mapping['e'.repeat(i + 3)] = dayNames[i]
  mapping['i'.repeat(i + 3)] = dayNames[i]
}
same('E', dayNames[0], 1, 2)
same('e', (s) => s.day(), 1, 2)
// moment-style weekday names
mapping.ddd = dayNames[0]
mapping.dddd = dayNames[1]
// y is padded to the number of letters from 3 up. u is the extended year, like y, but padded at every width and never truncated
for (let i = 1; i <= 6; i += 1) {
  mapping['u'.repeat(i)] = (s) => yearWidth(s, i)
  if (i >= 3) {
    mapping['y'.repeat(i)] = mapping['u'.repeat(i)]
  }
}
// iso week-year, like date-fns R and luxon kkkk - date-fns pads R but never truncates it
for (let i = 1; i <= 4; i += 1) {
  mapping['R'.repeat(i)] = (s) => signedPad(s.weekYear(), i)
}
mapping.kkkk = mapping.RRRR
//fraction of a second, truncated or padded to the number of letters
for (let i = 1; i <= 9; i += 1) {
  mapping['S'.repeat(i)] = (s) => fraction(s, i)
}
//repeated X and x are iso offsets, like the unicode spec - 'Z' for utc, or never. widths with seconds are the same as without
for (const [c, useZ] of [['X', true], ['x', false]] as const) {
  mapping[c.repeat(2)] = (s) => isoOffset(s, '', useZ)
  mapping[c.repeat(3)] = (s) => isoOffset(s, ':', useZ)
  mapping[c.repeat(4)] = mapping[c.repeat(2)]
  mapping[c.repeat(5)] = mapping[c.repeat(3)]
}
// day periods, b and B, in every width - 'noon', 'midnight', or 'in the afternoon'
for (let i = 1; i <= 4; i += 1) {
  mapping['b'.repeat(i)] = (s) => dayPeriod(s, false)
  mapping['B'.repeat(i)] = (s) => dayPeriod(s, true)
}

// one letter standing in for another, at every width
const addAlias = (char: string, to: string, n: number): void => {
  for (let i = 1; i <= n; i += 1) {
    mapping[char.repeat(i)] = mapping[to.repeat(i)]
  }
}
addAlias('q', 'Q', 5)
addAlias('N', 'G', 5) // moment era
addAlias('L', 'M', 5)
addAlias('Y', 'y', 6)
addAlias('c', 'e', 6)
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
  // don't print anything if it's an invalid date
  if (s.isValid() !== true) {
    return ''
  }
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
