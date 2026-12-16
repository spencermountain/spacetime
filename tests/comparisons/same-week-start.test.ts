import test from 'tape'
import spacetime from '../_lib/index.ts'

test('isSame compares both dates with the same week start', t => {
  const sunday = spacetime('2025-02-02', 'UTC', { weekStart: 0 })
  const monday = spacetime('2025-02-03', 'UTC')
  t.equal(sunday.isSame(spacetime(sunday.epoch, 'UTC'), 'week'), true, 'identical instant')
  t.equal(sunday.isSame(monday, 'weeks'), true, 'Sunday starts the week')
  t.equal(monday.isSame(sunday, 'week'), false, 'Monday starts the week')
  t.equal(monday.startOf('week').date(), 3, 'the other date keeps its week start')
  t.end()
})

test('a shared week start respects the timezone comparison option', t => {
  const sunday = spacetime('2025-02-02T00:30:00', 'UTC', { weekStart: 0 })
  const saturday = spacetime(sunday.epoch, 'America/New_York')
  t.equal(sunday.isSame(saturday, 'week'), true, 'same Sunday in UTC')
  t.equal(sunday.isSame(saturday, 'week', false), false, 'different weeks in local time')
  t.equal(saturday.date(), 1, 'the other date keeps its timezone')
  t.end()
})
