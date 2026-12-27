import test from 'tape'
import spacetime from '../_lib/index.ts'
import useOldTz from '../_lib/use-old-tz.ts'

// 12:00am  ->  1:02am  ->  2nd 1:02am ->  2:02am
// dst:true -> dst:true -> dst:false   ->  dst:false
test('add-fall-dst', (t) => {
  useOldTz(spacetime(null, 'UTC'), t)
  let d = spacetime('2020-11-01T00:02:00', 'America/Chicago')
  t.equal(d.timezone().current.isDST, true, `${d.time()} true`)
  t.equal(d.time(), '12:02am', '12:02am')

  d = d.add(30, 'minutes')
  t.equal(d.time(), '12:32am', '12:32am')
  t.equal(d.timezone().current.isDST, true, `${d.time()} true`)

  // (first time at 1:00am)
  d = d.add(30, 'minutes')
  t.equal(d.time(), '1:02am', '1:02am')
  t.equal(d.timezone().current.isDST, true, `${d.time()} true`)

  d = d.add(30, 'minutes')
  t.equal(d.time(), '1:32am', '1:32am')
  t.equal(d.timezone().current.isDST, true, `${d.time()} true`)

  // enter standard time here
  // (repeat 1am)
  d = d.add(30, 'minutes')
  t.equal(d.time(), '1:02am', '---1:02am - 2nd time')
  t.equal(d.timezone().current.isDST, false, `${d.time()} false`)

  d = d.add(30, 'minutes')
  t.equal(d.time(), '1:32am', '1:32am - 2nd time')
  t.equal(d.timezone().current.isDST, false, `${d.time()} false`)

  d = d.add(30, 'minutes')
  t.equal(d.time(), '2:02am', '2:02am')
  t.equal(d.timezone().current.isDST, false, `${d.time()} false`)
  t.end()
})

// Subtraction traverses the repeated hour in reverse.

test('dst-fall-minus', (t) => {
  useOldTz(spacetime(null, 'UTC'), t)
  let d = spacetime('2020-11-01', 'America/Chicago')
  d = d.set('2020-11-01T03:01:00').goto('America/Chicago')
  t.equal(d.time(), '3:01am', '3:01am')
  t.equal(d.timezone().current.isDST, false, `${d.time()} false`)

  d = d.minus(30, 'minutes')
  t.equal(d.time(), '2:31am', '2:31am')
  t.equal(d.timezone().current.isDST, false, `${d.time()} false`)

  d = d.minus(30, 'minutes')
  t.equal(d.time(), '2:01am', '2:01am')
  t.equal(d.timezone().current.isDST, false, `${d.time()} false`)

  d = d.minus(30, 'minutes')
  t.equal(d.time(), '1:31am', '1:31am')
  t.equal(d.timezone().current.isDST, false, `${d.time()} false`)

  d = d.minus(30, 'minutes')
  t.equal(d.time(), '1:01am', '1:01am')
  t.equal(d.timezone().current.isDST, false, `${d.time()} false`)

  // 1am for the second time
  d = d.minus(30, 'minutes')
  t.equal(d.time(), '1:31am', '1:31am - 2')
  t.equal(d.timezone().current.isDST, true, `${d.time()} true`)

  d = d.minus(30, 'minutes')
  t.equal(d.time(), '1:01am', '1:01am - 2')
  t.equal(d.timezone().current.isDST, true, `${d.time()} true`)

  d = d.minus(30, 'minutes')
  t.equal(d.time(), '12:31am', '12:31am')
  t.equal(d.timezone().current.isDST, true, `${d.time()} true`)

  d = d.minus(30, 'minutes')
  t.equal(d.time(), '12:01am', '12:01am')
  t.equal(d.timezone().current.isDST, true, `${d.time()} true`)
  t.end()
})

// 12:00am  ->  1:02am  ->  3:02am ->  4:02am
//  false   ->   false  ->  true   ->  true
test('add-spring-dst', (t) => {
  useOldTz(spacetime(null, 'UTC'), t)
  let d = spacetime('2020-03-08T00:02:00', 'America/Chicago')
  t.equal(d.timezone().current.isDST, false, `${d.time()} false`)
  t.equal(d.time(), '12:02am', '12:02am')

  d = d.add(30, 'minutes')
  t.equal(d.timezone().current.isDST, false, `${d.time()} false`)
  t.equal(d.time(), '12:32am', '12:32am')

  d = d.add(30, 'minutes')
  t.equal(d.timezone().current.isDST, false, `${d.time()} false`)
  t.equal(d.time(), '1:02am', '1:02am')
  d = d.add(30, 'minutes')
  t.equal(d.timezone().current.isDST, false, `${d.time()} false`)
  t.equal(d.time(), '1:32am', '1:32am')
  // ---skip 2am---
  d = d.add(30, 'minutes')
  t.equal(d.timezone().current.isDST, true, `${d.time()} true`)
  t.equal(d.time(), '3:02am', '3:02am')
  d = d.add(30, 'minutes')
  t.equal(d.timezone().current.isDST, true, `${d.time()} true`)
  t.equal(d.time(), '3:32am', '3:32am')
  t.end()
})

// clocks jump from 11pm to midnight, so the last hour of the day is skipped
test('a skipped 11pm stays at the end of the day', (t) => {
  const clock = spacetime(null, 'UTC')
  const original = clock.timezones
  // Pin the transition rules so future timezone-data updates do not move the gap.
  clock.timezones = { ...original, 'america/nuuk': { offset: -1, hem: 'n', dst: '03/27:23->10/30:24' } }
  t.teardown(() => { clock.timezones = original })
  const zone = 'America/Nuuk'
  const want = '2027-03-27T22:30:00.000-02:00'
  const s = spacetime('2027-02-27T23:30:00', zone)
  t.equal(s.add(28, 'days').iso(), want, 'add days')
  t.equal(s.add(1, 'month').iso(), want, 'add a month')
  t.equal(s.month('march').iso(), want, 'month()')
  t.equal(spacetime('2027-04-27T23:30:00', zone).subtract(1, 'month').iso(), want, 'subtract a month')
  t.equal(spacetime('2026-12-27T23:30:00', zone).add(1, 'quarter').iso(), want, 'add a quarter')
  t.equal(spacetime('2027-03-29T23:30:00', zone).subtract(2, 'days').iso(), want, 'subtract days')
  t.equal(spacetime('2027-10-23T23:30:00', zone).subtract(30, 'weeks').iso(), want, 'subtract weeks')
  t.equal(s.add(29, 'days').iso(), '2027-03-28T23:30:00.000-01:00', 'the next day has an 11pm')
  t.end()
})
