import test from 'tape'
import spacetime from '../_lib/index.ts'

// Lord Howe shifts by 30 minutes, so the clock hour around each change lasts 90 or 30 minutes.
// (these match Temporal's round({ smallestUnit: 'hour', roundingMode: 'floor' | 'ceil' }))
const tz = 'Australia/Lord_Howe'
const pinZone = (t: test.Test) => {
  // Pin the transition rules so future timezone-data updates do not move the changes.
  const clock = spacetime(null, 'UTC')
  const original = clock.timezones
  clock.timezones = {
    ...original,
    'australia/lord_howe': { offset: 10.5, hem: 's', dst: '04/04:02->10/03:02' }
  }
  t.teardown(() => {
    clock.timezones = original
  })
}

test('hour boundaries when a half-hour repeats', (t) => {
  pinZone(t)
  // dst ends 2027-04-04 at 2:00 (clocks go back to 1:30), so 1am lasts 90 minutes
  const cases = [
    ['2027-04-04T01:10:00.000+11:00', '2027-04-04T00:00:00.000+11:00'],
    ['2027-04-04T01:40:00.000+11:00', '2027-04-04T00:00:00.000+11:00'],
    ['2027-04-04T01:40:00.000+10:30', '2027-04-04T00:00:00.000+11:00']
  ]
  for (const [iso, last] of cases) {
    const s = spacetime(iso).goto(tz)
    t.equal(s.startOf('hour').iso(), '2027-04-04T01:00:00.000+11:00', `${iso} startOf`)
    t.equal(s.endOf('hour').iso(), '2027-04-04T01:59:59.999+10:30', `${iso} endOf`)
    t.equal(s.next('hour').iso(), '2027-04-04T02:00:00.000+10:30', `${iso} next`)
    t.equal(s.last('hour').iso(), last, `${iso} last`)
    t.equal(s.ceil('hour').iso(), '2027-04-04T02:00:00.000+10:30', `${iso} ceil`)
  }
  const s = spacetime('2027-04-04T01:40:00.000+10:30').goto(tz)
  t.equal(s.progress('hour'), 0.78, '70 of 90 minutes have passed')
  const after = spacetime('2027-04-04T02:10:00.000+10:30').goto(tz)
  t.equal(after.last('hour').iso(), '2027-04-04T01:00:00.000+11:00', 'the hour before 2am')
  t.end()
})

test('hour boundaries when a half-hour is skipped', (t) => {
  pinZone(t)
  // dst starts 2027-10-03 at 2:00 (clocks jump to 2:30), so 2am lasts 30 minutes
  let s = spacetime('2027-10-03T01:30:00.000+10:30').goto(tz)
  t.equal(s.endOf('hour').iso(), '2027-10-03T01:59:59.999+10:30', '1am ends at the jump')
  t.equal(s.next('hour').iso(), '2027-10-03T02:30:00.000+11:00', 'the next hour begins at 2:30')
  s = spacetime('2027-10-03T02:45:00.000+11:00').goto(tz)
  t.equal(s.startOf('hour').iso(), '2027-10-03T02:30:00.000+11:00', '2am begins at 2:30')
  t.equal(s.endOf('hour').iso(), '2027-10-03T02:59:59.999+11:00', '2am ends at 3:00')
  t.equal(s.next('hour').iso(), '2027-10-03T03:00:00.000+11:00', 'next hour')
  t.equal(s.last('hour').iso(), '2027-10-03T01:00:00.000+10:30', 'last hour')
  t.equal(s.progress('hour'), 0.5, '15 of 30 minutes have passed')
  s = spacetime('2027-10-03T03:10:00.000+11:00').goto(tz)
  t.equal(s.last('hour').iso(), '2027-10-03T02:30:00.000+11:00', 'the short hour is not skipped')
  t.end()
})

test('hour boundaries when the clock jumps at a quarter to the hour', (t) => {
  const clock = spacetime(null, 'UTC')
  const original = clock.timezones
  clock.timezones = {
    ...original,
    'pacific/chatham': { offset: 12.75, hem: 's', dst: '04/04:03:45->09/26:02:45' }
  }
  t.teardown(() => {
    clock.timezones = original
  })
  // dst starts 2027-09-26 at 2:45 (clocks jump to 3:45), so 3am lasts 15 minutes
  const start = '2027-09-26T03:45:00.000+13:45'
  const next = '2027-09-26T04:00:00.000+13:45'
  for (const time of ['03:45:00', '03:45:20', '03:50:00', '03:50:40', '03:59:59']) {
    const s = spacetime(`2027-09-26T${time}.000+13:45`).goto('Pacific/Chatham')
    t.equal(s.startOf('hour').iso(), start, `${time} startOf`)
    t.equal(s.endOf('hour').add(1, 'millisecond').iso(), next, `${time} endOf`)
    t.equal(s.next('hour').iso(), next, `${time} next`)
  }
  let s = spacetime('2027-09-26T03:50:00.000+13:45').goto('Pacific/Chatham')
  t.equal(s.ceil('hour').iso(), next, 'ceil')
  t.equal(s.nearest('hour').iso(), start, 'nearest')
  t.equal(s.progress('hour'), 0.33, '5 of 15 minutes have passed')
  s = spacetime('2027-09-26T02:15:00.000+12:45').goto('Pacific/Chatham')
  t.equal(s.endOf('hour').iso(), '2027-09-26T02:44:59.999+12:45', '2am ends at the jump')
  t.equal(s.next('hour').iso(), start, 'the next hour begins at 3:45')
  t.equal(s.ceil('hour').iso(), start, 'ceil from 2am')
  t.equal(s.progress('hour'), 0.33, '15 of 45 minutes have passed')
  s = spacetime('2027-09-26T04:10:00.000+13:45').goto('Pacific/Chatham')
  t.equal(s.last('hour').iso(), start, 'the short hour is not skipped')
  t.end()
})
