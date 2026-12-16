import test from 'tape'
import spacetime from '../_lib/index.ts'

// Lord Howe shifts by 30 minutes. Hours measure elapsed time,
// so the clock minutes change when an hour is added across that shift.
test('add hours across a half-hour dst change', (t) => {
  const tz = 'Australia/Lord_Howe'
  // dst ends 2027-04-04 at 2:00 (clocks go back to 1:30)
  let s = spacetime('2027-04-04T01:00:00.000+11:00').goto(tz)
  t.equal(s.add(1, 'hour').iso(), '2027-04-04T01:30:00.000+10:30', 'into the repeated half-hour')
  t.equal(s.add(2, 'hours').iso(), '2027-04-04T02:30:00.000+10:30', 'past the fall-back')
  s = spacetime('2027-04-04T02:30:00.000+10:30').goto(tz)
  t.equal(s.subtract(2, 'hours').iso(), '2027-04-04T01:00:00.000+11:00', 'back over the fall-back')
  t.equal(spacetime('2027-04-04T01:10:00.000+11:00').goto(tz).endOf('hour').iso(), '2027-04-04T01:59:59.999+11:00', 'end of the hour before the fall-back')
  // dst starts 2027-10-03 at 2:00 (clocks jump to 2:30)
  s = spacetime('2027-10-03T01:40:00.000+10:30').goto(tz)
  t.equal(s.add(1, 'hour').iso(), '2027-10-03T03:10:00.000+11:00', 'over the jump')
  s = spacetime('2027-10-03T03:10:00.000+11:00').goto(tz)
  t.equal(s.subtract(1, 'hour').iso(), '2027-10-03T01:40:00.000+10:30', 'back over the jump')
  t.end()
})
