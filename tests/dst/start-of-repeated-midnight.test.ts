import test from 'tape'
import spacetime from '../_lib/index.ts'

// clocks go back from 1am to 12am on these days, so midnight happens twice
// and the day begins at the first one
const pinZones = (t: test.Test) => {
  // Pin the transition rules so future timezone-data updates do not move the fold.
  const clock = spacetime(null, 'UTC')
  const original = clock.timezones
  clock.timezones = {
    ...original,
    'atlantic/azores': { offset: 0, hem: 'n', dst: '03/28:00->10/31:01' },
    'america/havana': { offset: -4, hem: 'n', dst: '03/08:00->11/01:01' }, // Cuba's usual rule; it falls on November 1 when that is a Sunday (2026's was suspended)
    'asia/beirut': { offset: 3, hem: 'n', dst: '03/28:00->10/30:24' }
  }
  t.teardown(() => {
    clock.timezones = original
  })
}

test('start of day when midnight repeats', (t) => {
  pinZones(t)
  const zone = 'Atlantic/Azores'
  const inputs = [
    '2027-10-31T00:00:00.000Z',
    '2027-10-31T00:30:00.000Z',
    '2027-10-31T00:00:00.000-01:00',
    '2027-10-31T00:30:00.000-01:00',
    '2027-10-31T12:00:00.000-01:00',
    '2027-10-31T23:59:59.999-01:00'
  ]
  for (const iso of inputs) {
    const s = spacetime(iso).goto(zone)
    for (const unit of ['day', 'date'] as const) {
      const start = s.startOf(unit)
      t.equal(start.iso(), '2027-10-31T00:00:00.000Z', `${iso} ${unit} begins at the first midnight`)
      t.equal(s.endOf(unit).iso(), '2027-10-31T23:59:59.999-01:00', `${iso} ${unit} ends that night`)
      t.equal(s.endOf(unit).epoch - start.epoch + 1, 25 * 60 * 60 * 1000, `${iso} ${unit} has 25 hours`)
    }
  }
  const afternoon = spacetime('2027-10-31T12:00:00.000-01:00').goto(zone)
  t.equal(afternoon.subtract(1, 'day').endOf('day').epoch + 1, afternoon.startOf('day').epoch, 'the day before ends just before it begins')
  t.equal(afternoon.progress('day'), 0.52, '13 of 25 hours have passed')
  const sunday = spacetime('2027-10-31T12:00:00.000-01:00', zone, { weekStart: 0 })
  t.equal(sunday.startOf('week').iso(), '2027-10-31T00:00:00.000Z', 'a week starting on sunday')
  t.end()
})

test('start of month when its first midnight repeats', (t) => {
  pinZones(t)
  const s = spacetime('2026-11-15T12:00:00.000-05:00').goto('America/Havana')
  t.equal(s.startOf('month').iso(), '2026-11-01T00:00:00.000-04:00', 'november begins at the first midnight')
  t.equal(s.subtract(1, 'month').endOf('month').iso(), '2026-10-31T23:59:59.999-04:00', 'october ends just before november begins')
  t.equal(s.startOf('day').iso(), '2026-11-15T00:00:00.000-05:00', 'other days are unchanged')
  t.end()
})

test('start of day keeps a single midnight on other fall-backs', (t) => {
  pinZones(t)
  const cases = [
    // 2am -> 1am, after midnight
    ['America/New_York', '2027-11-07T12:00:00.000-05:00', '2027-11-07T00:00:00.000-04:00'],
    // 12am -> 11pm, so 11pm repeats on the day before
    ['Asia/Beirut', '2027-10-31T12:00:00.000+02:00', '2027-10-31T00:00:00.000+02:00'],
    ['Asia/Beirut', '2027-10-30T23:30:00.000+02:00', '2027-10-30T00:00:00.000+03:00']
  ]
  for (const [zone, iso, start] of cases) {
    t.equal(spacetime(iso).goto(zone).startOf('day').iso(), start, `${zone} ${iso}`)
  }
  t.end()
})
