import test from 'tape'
import spacetime from '../_lib/index.ts'

// clocks jump from 00:00 to 01:00 on these days, so the day begins at 1am
const cases = [
  ['Asia/Beirut', '2027-03-21', '2027-03-28T01:00:00.000+03:00', '2027-04-04'],
  ['America/Santiago', '2027-08-29', '2027-09-05T01:00:00.000-03:00', '2027-09-12'],
  ['Africa/Cairo', '2027-04-23', '2027-04-30T01:00:00.000+03:00', '2027-05-07'],
  ['Atlantic/Azores', '2027-03-21', '2027-03-28T01:00:00.000Z', '2027-04-04']
]

// Pin the transition rules so future timezone-data updates do not move the gaps.
const pinZones = (t: test.Test) => {
  const clock = spacetime(null, 'UTC')
  const original = clock.timezones
  clock.timezones = {
    ...original,
    'asia/beirut': { offset: 3, hem: 'n', dst: '03/28:00->10/30:24' },
    'america/santiago': { offset: -4, hem: 's', dst: '04/03:24->09/05:00' },
    'africa/cairo': { offset: 3, hem: 'n', dst: '04/30:00->10/28:24' },
    'atlantic/azores': { offset: 0, hem: 'n', dst: '03/28:00->10/31:01' }
  }
  t.teardown(() => {
    clock.timezones = original
  })
}

test('add a week onto a skipped midnight', (t) => {
  pinZones(t)
  for (const [zone, before, gap, after] of cases) {
    const s = spacetime(`${before}T00:00:00`, zone)
    const week = s.add(1, 'week')
    t.equal(week.iso(), gap, `${zone} +1 week`)
    t.equal(week.dayName(), s.dayName(), `${zone} +1 week keeps the weekday`)
    t.equal(week.iso(), s.add(7, 'days').iso(), `${zone} +1 week is 7 days`)
    t.equal(s.subtract(7, 'days').add(1, 'fortnight').iso(), gap, `${zone} +1 fortnight`)
    const later = spacetime(`${after}T00:00:00`, zone)
    t.equal(later.subtract(1, 'week').iso(), gap, `${zone} -1 week`)
  }
  t.end()
})

test('end of a week before a skipped midnight', (t) => {
  pinZones(t)
  const s = spacetime('2027-03-24T12:00:00', 'Asia/Beirut').weekStart('sunday')
  t.equal(s.startOf('week').iso(), '2027-03-21T00:00:00.000+02:00', 'week starts on sunday')
  t.equal(s.endOf('week').iso(), '2027-03-27T23:59:59.999+02:00', 'week ends on saturday')
  t.equal(s.endOf('week').add(1, 'millisecond').iso(), '2027-03-28T01:00:00.000+03:00', 'next week starts at 1am')
  t.end()
})

test('end of a week that begins at a skipped midnight', (t) => {
  pinZones(t)
  for (const [zone, , gap, after] of cases) {
    const start = spacetime(gap).goto(zone)
    const s = start.add(2, 'days').weekStart(start.day())
    t.equal(s.startOf('week').iso(), gap, `${zone} week starts at 1am`)
    const end = s.endOf('week')
    t.equal(end.add(1, 'millisecond').format('iso-short'), after, `${zone} next week starts on the next date`)
    t.equal(end.format('{iso-short} {time-24}'), start.add(6, 'days').format('{iso-short} 23:59'), `${zone} ends at midnight`)
    t.ok(end.isSame(s, 'week'), `${zone} ends in the same week`)
    t.equal(end.epoch + 1, s.next('week').epoch, `${zone} next week begins right after`)
    t.equal(end.progress('week'), 1, `${zone} progress is complete`)
  }
  t.end()
})
