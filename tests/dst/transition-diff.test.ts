import test from 'tape'
import spacetime from '../_lib/index.ts'
import useOldTz from '../_lib/use-old-tz.ts'

// 2am is skipped
test('spring-diff', (t) => {
  useOldTz(spacetime(null, 'UTC'), t)
  let before = spacetime('2020-03-08T01:00:00', 'America/Chicago')
  let after = spacetime('2020-03-08T03:00:00', 'America/Chicago')
  let delta = after.since(before).diff
  t.equal(delta.hours, 1, '1 hour later')

  before = spacetime('2020-03-08T01:59:00', 'America/Chicago')
  after = spacetime('2020-03-08T03:01:00', 'America/Chicago')
  delta = after.since(before).diff
  t.equal(delta.minutes, 2, '2 min later')

  t.end()
})

// there are two 1:00ams
test('fall-diff', (t) => {
  useOldTz(spacetime(null, 'UTC'), t)
  const before = spacetime('2020-11-01T01:50:00-05:00').goto('America/Chicago')
  const after = spacetime('2020-11-01T01:10:00-06:00').goto('America/Chicago')
  const delta = after.since(before).diff
  t.equal(delta.hours, 0, 'less than an hour across the repeated hour')
  t.equal(delta.minutes, 20, '20 minutes later')
  t.equal(after.epoch - before.epoch, 20 * 60000, '20 elapsed minutes')
  t.end()
})

// the clock reads the same an hour later
test('fall-diff - an hour or more', (t) => {
  useOldTz(spacetime(null, 'UTC'), t)
  const before = spacetime('2020-11-01T01:30:00-05:00').goto('America/Chicago')
  const after = spacetime('2020-11-01T01:30:00-06:00').goto('America/Chicago')
  t.equal(before.time(), after.time(), 'same clock time')

  let since = after.since(before)
  t.equal(since.diff.hours, 1, 'one hour later')
  t.equal(since.rounded, '1 hour ago', 'not now')
  t.equal(since.direction, 'past', 'before is in the past')
  t.equal(since.iso, 'P0Y0M0DT1H0M0S', 'iso duration')

  since = before.since(after)
  t.equal(since.diff.hours, -1, 'one hour earlier')
  t.equal(since.rounded, 'in 1 hour', 'after is in the future')

  since = before.since(after.add(15, 'minutes'))
  t.equal(since.diff.hours, -1, 'an hour, and')
  t.equal(since.diff.minutes, -15, 'fifteen minutes')
  t.equal(since.precise, 'in 1 hour, 15 minutes', 'not 75 minutes')
  t.end()
})
