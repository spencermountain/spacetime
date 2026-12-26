import test from 'tape'
import spacetime from '../_lib/index.ts'

test('diff uses the receiver timezone across spring-forward DST regardless of direction', (t) => {
  // 2026-03-14 00:00 -> 2026-03-15 00:00 in America/New_York is 1 calendar day (23 elapsed hours)
  const nyBefore = spacetime('2026-03-14 00:00', 'America/New_York')
  const nyAfter = spacetime('2026-03-15 00:00', 'America/New_York')
  const utcBefore = nyBefore.goto('UTC')
  const utcAfter = nyAfter.goto('UTC')

  t.equal(nyBefore.diff(utcAfter, 'days'), 1, 'NY forward vs UTC')
  t.equal(nyAfter.diff(utcBefore, 'days'), -1, 'NY backward vs UTC')
  t.equal(nyAfter.diff(utcBefore.format('iso'), 'days'), -1, 'NY backward vs ISO Z string')
  t.equal(utcBefore.diff(nyAfter, 'days'), 0, 'UTC forward vs NY (23h < 24h)')
  t.equal(utcAfter.diff(nyBefore, 'days'), utcAfter.diff(utcBefore, 'days'), 'UTC backward matches same-tz')
  t.equal(utcAfter.diff(nyBefore, 'days') || 0, 0, 'UTC backward vs NY (23h < 24h)')
  t.deepEqual(nyAfter.diff(utcBefore), nyAfter.diff(nyBefore), 'full diff matches same-timezone diff')
  t.equal(utcBefore.tz, 'utc', 'other instance timezone is not mutated')
  t.end()
})

test('diff uses the receiver timezone across fall-back DST regardless of direction', (t) => {
  // 2026-11-07 00:00 -> 2026-11-07 23:30 in America/New_York is 24.5 elapsed hours (< 1 NY day, >= 1 UTC day)
  const nyStart = spacetime('2026-11-07 00:00', 'America/New_York')
  const nyEnd = spacetime('2026-11-07 23:30', 'America/New_York')
  const utcStart = nyStart.goto('UTC')
  const utcEnd = nyEnd.goto('UTC')

  t.equal(nyStart.diff(utcEnd, 'days'), 0, 'NY forward vs UTC (< 25h day)')
  t.equal(nyEnd.diff(utcStart, 'days') || 0, 0, 'NY backward vs UTC (< 25h day)')
  t.equal(utcStart.diff(nyEnd, 'days'), 1, 'UTC forward vs NY (24.5h >= 24h)')
  t.equal(utcEnd.diff(nyStart, 'days'), -1, 'UTC backward vs NY (24.5h >= 24h)')
  t.end()
})

test('diff uses the receiver timezone across month-length boundaries', (t) => {
  // Apr 30 20:00 -> May 30 20:00 EDT is 1 month in America/New_York,
  // but May 1 00:00 -> May 31 00:00 UTC is only 30 days (< 1 May month in UTC)
  const nyApr = spacetime('2024-04-30 20:00', 'America/New_York')
  const nyMay = spacetime('2024-05-30 20:00', 'America/New_York')
  const utcMay1 = nyApr.goto('UTC')
  const utcMay31 = nyMay.goto('UTC')

  t.equal(nyApr.diff(utcMay31, 'months'), 1, 'NY forward month diff')
  t.equal(nyMay.diff(utcMay1, 'months'), -1, 'NY backward month diff')
  t.equal(utcMay1.diff(nyMay, 'months'), 0, 'UTC forward month diff')
  t.equal(utcMay31.diff(nyApr, 'months') || 0, 0, 'UTC backward month diff')
  t.end()
})

test('diff handles cross-timezone year boundaries and fixed offsets', (t) => {
  const tokyo = spacetime('2025-01-01 01:00', 'Asia/Tokyo')
  const utc = spacetime('2024-12-31 20:00', 'UTC')

  t.equal(tokyo.diff(utc, 'years'), 0, 'tokyo -> utc years')
  t.equal(utc.diff(tokyo, 'years') || 0, 0, 'utc -> tokyo years')
  t.equal(tokyo.diff(utc, 'hours'), 4, 'tokyo -> utc hours')
  t.equal(utc.diff(tokyo, 'hours'), -4, 'utc -> tokyo hours')

  const fixed = spacetime('2024-05-30 20:00', '-04:00')
  const fixedStart = spacetime('2024-04-30 20:00', '-04:00').goto('UTC')
  t.equal(fixed.diff(fixedStart, 'months'), -1, 'fixed offset receiver timezone')
  t.end()
})
