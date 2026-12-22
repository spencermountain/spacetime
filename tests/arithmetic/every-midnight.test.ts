import test from 'tape'
import spacetime from '../_lib/index.ts'

test('every returns to midnight after a day starts at 1am', t => {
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

  const start = spacetime('2027-09-04', zone)
  const end = spacetime('2027-09-07T00:30:00', zone)
  const gap = '2027-09-05T01:00:00.000-03:00'
  const expected = [
    '2027-09-04T00:00:00.000-04:00',
    gap,
    '2027-09-06T00:00:00.000-03:00',
    '2027-09-07T00:00:00.000-03:00'
  ]
  t.deepEqual(start.every('day', end).map(d => d.iso()), expected, 'keep the final midnight before 00:30')
  t.deepEqual(end.each('days', start).map(d => d.iso()), expected, 'reversed range')

  const earlier = spacetime('2027-09-03', zone)
  t.deepEqual(earlier.every('day', end, 2).map(d => d.iso()), [
    '2027-09-03T00:00:00.000-04:00', gap, expected[3]
  ], 'two-day steps')

  const sunday = spacetime('2027-08-29', zone).weekStart('sunday')
  const until = spacetime('2027-09-12T00:30:00', zone)
  t.deepEqual(sunday.every('week', until).map(d => d.iso()), [
    '2027-08-29T00:00:00.000-04:00',
    gap,
    '2027-09-12T00:00:00.000-03:00'
  ], 'week starting on Sunday')
  t.end()
})
