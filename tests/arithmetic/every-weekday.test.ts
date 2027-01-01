import test from 'tape'
import spacetime from '../_lib/index.ts'

test('every weekday between two dates', t => {
  // 2026-03-05 is a thursday
  const start = spacetime('2026-03-05', 'UTC')
  const end = spacetime('2026-03-26', 'UTC')
  const list = (unit: string, step?: number) => start.every(unit, end, step).map(d => d.format('iso-short'))
  const mondays = ['2026-03-09', '2026-03-16', '2026-03-23']

  t.deepEqual(list('monday'), mondays, 'monday')
  t.deepEqual(list('Mondays'), mondays, 'plural and titlecase')
  t.deepEqual(list('mon'), mondays, 'short name')
  t.deepEqual(list('sunday'), ['2026-03-08', '2026-03-15', '2026-03-22'], 'sunday')
  t.deepEqual(list('thursday'), ['2026-03-05', '2026-03-12', '2026-03-19'], 'start is included, end is not')
  t.deepEqual(list('monday', 2), ['2026-03-09', '2026-03-23'], 'every second monday')
  t.deepEqual(end.every('monday', start).map(d => d.format('iso-short')), mondays, 'reversed range')
  t.end()
})

test('every weekday returns the start of each day', t => {
  const start = spacetime('2026-03-05T14:30:00', 'UTC')
  const isos = (unit: string, end: string) => start.every(unit, end).map(d => d.iso())
  t.deepEqual(isos('thursday', '2026-03-13'), ['2026-03-12T00:00:00.000Z'], 'today has already begun')
  t.deepEqual(isos('friday', '2026-03-13T10:00:00'), [
    '2026-03-06T00:00:00.000Z',
    '2026-03-13T00:00:00.000Z'
  ], 'not the time of the start')
  t.deepEqual(isos('monday', '2026-03-08'), [], 'no monday in the range')
  t.end()
})

test('every weekend begins on its saturday', t => {
  // 2026-03-05 is a thursday
  const start = spacetime('2026-03-05T14:30:00', 'UTC')
  const end = spacetime('2026-03-26', 'UTC')
  const list = (from: typeof start, step?: number) => from.every('weekend', end, step).map(d => d.iso())
  const weekends = ['2026-03-07T00:00:00.000Z', '2026-03-14T00:00:00.000Z', '2026-03-21T00:00:00.000Z']
  t.deepEqual(list(start), weekends, 'from a thursday')
  t.deepEqual(list(spacetime('2026-03-07', 'UTC')), weekends, 'a weekend that begins at the start is included')
  t.deepEqual(list(spacetime('2026-03-08', 'UTC')), weekends.slice(1), 'this weekend has already begun')
  t.deepEqual(list(start, 2), [weekends[0], weekends[2]], 'every second weekend')
  t.deepEqual(start.every('weekends', '2026-03-07'), [], 'no weekend in the range')
  t.end()
})

test('every weekday returns to midnight after a day starts at 1am', t => {
  const zone = 'America/Santiago'
  const clock = spacetime(null, 'UTC')
  const original = clock.timezones
  clock.timezones = {
    ...original,
    'america/santiago': { offset: -4, hem: 's', dst: '04/03:24->09/05:00' }
  }
  t.teardown(() => {
    clock.timezones = original
  })
  const gap = '2027-09-05T01:00:00.000-03:00'
  const sundays = [gap, '2027-09-12T00:00:00.000-03:00']
  t.deepEqual(spacetime('2027-09-01', zone).every('sunday', '2027-09-13').map(d => d.iso()), sundays, 'before the gap')
  t.deepEqual(spacetime(gap, zone).every('sunday', '2027-09-13').map(d => d.iso()), sundays, 'from the gap')
  t.end()
})
