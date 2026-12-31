import test from 'tape'
import spacetime from '../_lib/index.ts'
import type { TimeUnit } from '../../src/types/index.ts'

const diffKeys = [
  'milliseconds',
  'seconds',
  'minutes',
  'hours',
  'years',
  'months',
  'quarters',
  'weeks',
  'days'
] as const

const allUnits: TimeUnit[] = [
  'millisecond',
  'second',
  'minute',
  'hour',
  'day',
  'week',
  'month',
  'quarter',
  'year',
  'quarterHour',
  'fortnight',
  'season',
  'decade',
  'century',
  'millennium'
]

test('diff returns NaN for all keys when either date is invalid', (t) => {
  const valid = spacetime('2024-06-15T12:00:00Z', 'UTC')
  const invalid = spacetime('not a date', 'UTC')

  const cases = [
    ['invalid.diff(valid)', invalid.diff(valid)],
    ['valid.diff(invalid)', valid.diff(invalid)],
    ['invalid.diff(invalid)', invalid.diff(invalid)]
  ] as const

  cases.forEach(([label, obj]) => {
    diffKeys.forEach((key) => {
      t.ok(Number.isNaN(obj[key]), `${label}.${key} is NaN`)
    })
  })
  t.end()
})

test('diff returns NaN for single base and scaled units when either date is invalid', (t) => {
  const valid = spacetime('2024-06-15T12:00:00Z', 'UTC')
  const invalid = spacetime('not a date', 'UTC')

  allUnits.forEach((unit) => {
    t.ok(Number.isNaN(invalid.diff(valid, unit)), `invalid.diff(valid, ${unit}) is NaN`)
    t.ok(Number.isNaN(valid.diff(invalid, unit)), `valid.diff(invalid, ${unit}) is NaN`)
    t.ok(Number.isNaN(valid.diff('not a date', unit)), `valid.diff('not a date', ${unit}) is NaN`)
    t.ok(Number.isNaN(valid.diff(new Date(NaN), unit)), `valid.diff(new Date(NaN), ${unit}) is NaN`)
  })
  t.end()
})

test('diff still normalizes -0 to +0 for valid sub-scale reversed diffs', (t) => {
  const start = spacetime('2024-01-01T00:10:00Z', 'UTC')
  const end = spacetime('2024-01-01T00:00:00Z', 'UTC')
  t.ok(Object.is(start.diff(end, 'quarterHour'), 0), 'reversed sub-scale quarterHour returns +0')
  t.ok(Object.is(start.diff(end, 'fortnight'), 0), 'reversed sub-scale fortnight returns +0')
  t.ok(Object.is(start.diff(end, 'millennium'), 0), 'reversed sub-scale millennium returns +0')
  t.end()
})
