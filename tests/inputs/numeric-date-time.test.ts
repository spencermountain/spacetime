import test from 'tape'
import spacetime from '../_lib/index.ts'

// a time after a numeric date does not need am/pm, like after '2025/01/15' or 'Jan 15 2025'
test('a 24-hour time after a numeric date', (t) => {
  const arr: [string, string][] = [
    ['1/15/2025 15:44:49', '2025-01-15T15:44:49.000Z'],
    ['01/15/2025 15:44', '2025-01-15T15:44:00.000Z'],
    // Date.toLocaleString('en-US', { hour12: false })
    ['1/15/2025, 15:44:49', '2025-01-15T15:44:49.000Z'],
    ['1-15-2025 09:05', '2025-01-15T09:05:00.000Z'],
    ['1.15.2025 0:30', '2025-01-15T00:30:00.000Z'],
    ['1/15/25 23:59:59', '2025-01-15T23:59:59.000Z'],
    // a day over 12 comes first anyway
    ['25/01/2025 15:44', '2025-01-25T15:44:00.000Z']
  ]
  arr.forEach(([input, want]) => {
    t.equal(spacetime(input, 'UTC').iso(), want, input)
  })
  t.end()
})

test('a 24-hour time after a day-first date', (t) => {
  // Date.toLocaleString('en-GB')
  t.equal(spacetime('15/01/2025, 15:44:49', 'UTC', { dmy: true }).iso(), '2025-01-15T15:44:49.000Z', 'dmy')
  t.equal(spacetime('05/01/2025 15:44', 'UTC', { dmy: true }).iso(), '2025-01-05T15:44:00.000Z', 'dmy, day under 12')
  t.end()
})

test('a 24-hour time without a year', (t) => {
  const today = { year: 2024, month: 0, date: 1 }
  t.equal(spacetime('1/15 10:30', 'UTC', { today }).iso(), '2024-01-15T10:30:00.000Z', 'numeric')
  t.equal(spacetime('25 Mar 15:30', 'UTC', { today }).iso(), '2024-03-25T15:30:00.000Z', 'day and month name')
  t.end()
})

test('the time keeps its other forms', (t) => {
  t.equal(spacetime('1/15/2025 3:44:49 pm', 'UTC').iso(), '2025-01-15T15:44:49.000Z', 'pm')
  t.equal(spacetime('1/15/2025 12:05 am', 'UTC').iso(), '2025-01-15T00:05:00.000Z', 'am')
  t.equal(spacetime('1/15/2025', 'UTC').iso(), '2025-01-15T00:00:00.000Z', 'no time')
  t.equal(spacetime('1/15/2025 24:30', 'UTC').isValid(), false, 'hour 24')
  t.equal(spacetime('1/15/2025 13:30 pm', 'UTC').isValid(), false, '13pm')
  t.end()
})
