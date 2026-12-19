import { ordinal } from '../../fns.ts'
import type { Spacetime } from '../../types/index.ts'

// 'b' and 'B' day periods, like date-fns and the unicode spec
const dayPeriod = (s: Spacetime, flexible: boolean): string => {
  const hour = s.hour()
  if (s.minute() === 0) {
    if (hour === 12) {
      return 'noon'
    }
    if (hour === 0) {
      return 'midnight'
    }
  }
  if (flexible === false) {
    return s.ampm().toUpperCase()
  }
  if (hour >= 17) {
    return 'in the evening'
  }
  if (hour >= 12) {
    return 'in the afternoon'
  }
  if (hour >= 4) {
    return 'in the morning'
  }
  return 'at night'
}

type Fmt = (s: Spacetime, str: string) => string
type Part = (s: Spacetime, fmt: Fmt) => string

const pattern = (str: string): Part => (s, fmt) => fmt(s, str)
// 'April 3rd, 2017'
const ordinalDate = (prefix: string): Part => (s, fmt) => fmt(s, prefix) + ordinal(s.date()) + ', ' + s.year()
// '5:01 PM EDT'
const zoneAbbr = (str: string): Part => (s, fmt) => fmt(s, str) + ' ' + s.format('{timezone-short}')
const joins = [', ', ', ', ' at ', ' at ']
const join = (date: Part, time: Part, i: number): Part => (s, fmt) => date(s, fmt) + joins[i] + time(s, fmt)

// date-fns en-US presets: 'P' dates, 'p' times, and 'Pp' pairs of the same width
const dateFns = {
  dates: [pattern('MM/dd/yyyy'), pattern('MMM d, yyyy'), ordinalDate('MMMM '), ordinalDate('EEEE, MMMM ')],
  times: [pattern('h:mm a'), pattern('h:mm:ss a'), pattern('h:mm:ss a O'), pattern('h:mm:ss a OOOO')]
}
// luxon presets: 'f' date-times, 'F' with seconds
const luxon = {
  dates: [pattern('M/d/yyyy'), pattern('MMM d, yyyy'), pattern('MMMM d, yyyy'), pattern('EEEE, MMMM d, yyyy')],
  times: [pattern('h:mm a'), pattern('h:mm a'), zoneAbbr('h:mm a'), zoneAbbr('h:mm a')],
  seconds: [pattern('h:mm:ss a'), pattern('h:mm:ss a'), zoneAbbr('h:mm:ss a'), zoneAbbr('h:mm:ss a')]
}
// luxon 't' time presets - wider adds seconds, then the zone. ('T' is left alone: unquoted ISO patterns rely on it)
const luxonTimes = [pattern('h:mm a'), pattern('h:mm:ss a'), zoneAbbr('h:mm:ss a'), zoneAbbr('h:mm:ss a')]

const presets: Record<string, Part> = {}
for (let i = 0; i < 4; i += 1) {
  const P = 'P'.repeat(i + 1)
  presets[P] = dateFns.dates[i]
  presets['p'.repeat(i + 1)] = dateFns.times[i]
  // any date width can pair with any time width - the date width picks the joiner
  for (let o = 0; o < 4; o += 1) {
    presets[P + 'p'.repeat(o + 1)] = join(dateFns.dates[i], dateFns.times[o], i)
  }
  presets['f'.repeat(i + 1)] = join(luxon.dates[i], luxon.times[i], i)
  presets['F'.repeat(i + 1)] = join(luxon.dates[i], luxon.seconds[i], i)
  presets['t'.repeat(i + 1)] = luxonTimes[i]
}

export { dayPeriod, presets }
