import test from 'tape'
import spacetime from '../_lib/index.ts'

// '5pm' is read after '2025/01/15' and 'Jan 15 2025', and here too
test('an hour with am/pm after a numeric date', (t) => {
  const arr: [string, string][] = [
    ['1/15/2025 5pm', '2025-01-15T17:00:00.000Z'],
    ['01/15/2025 5 PM', '2025-01-15T17:00:00.000Z'],
    ['1/15/2025, 11am', '2025-01-15T11:00:00.000Z'],
    ['1-15-2025 12am', '2025-01-15T00:00:00.000Z'],
    ['1.15.2025 12pm', '2025-01-15T12:00:00.000Z'],
    ['1/15/25 5pm', '2025-01-15T17:00:00.000Z'],
    // a day over 12 comes first anyway
    ['25/01/2025 5pm', '2025-01-25T17:00:00.000Z']
  ]
  arr.forEach(([input, want]) => {
    t.equal(spacetime(input, 'UTC').iso(), want, input)
  })
  t.equal(spacetime('05/01/2025 5pm', 'UTC', { dmy: true }).iso(), '2025-01-05T17:00:00.000Z', 'dmy')
  t.end()
})

test('an hour with am/pm without a year', (t) => {
  const today = { year: 2024, month: 0, date: 1 }
  t.equal(spacetime('1/15 5pm', 'UTC', { today }).iso(), '2024-01-15T17:00:00.000Z', 'numeric')
  t.equal(spacetime('25 Mar 5pm', 'UTC', { today }).iso(), '2024-03-25T17:00:00.000Z', 'day and month name')
  t.equal(spacetime('25 Mar 5 am', 'UTC', { today }).iso(), '2024-03-25T05:00:00.000Z', 'with a space')
  t.end()
})

test('an hour that is not a time is still invalid', (t) => {
  for (const input of ['1/15/2025 5', '1/15/2025 13pm', '1/15/2025 0am', '1/15/2025 5gmt', '25 Mar 13pm']) {
    t.equal(spacetime(input, 'UTC').isValid(), false, input)
  }
  t.end()
})
