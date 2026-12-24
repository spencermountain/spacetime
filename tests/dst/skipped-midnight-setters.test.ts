import test from 'tape'
import spacetime from '../_lib/index.ts'

// Days that begin at 1am, because the clocks went forward at midnight.
const cases = [
  ['America/Santiago', '2026-09-06', '-03:00'],
  ['Africa/Cairo', '2026-04-24', '+03:00'],
  ['Asia/Beirut', '2026-03-29', '+03:00']
] as const

// Pin the transition rules so future timezone-data updates do not move the gaps.
const pinZones = (t: test.Test) => {
  const clock = spacetime(null, 'UTC')
  const original = clock.timezones
  clock.timezones = {
    ...original,
    'america/santiago': { offset: -4, hem: 's', dst: '04/04:24->09/06:00' },
    'africa/cairo': { offset: 3, hem: 'n', dst: '04/24:00->10/29:24' },
    'asia/beirut': { offset: 3, hem: 'n', dst: '03/29:00->10/25:00' }
  }
  t.teardown(() => { clock.timezones = original })
}

test('midnight from any hour of a day without one', (t) => {
  pinZones(t)
  for (const [zone, day, offset] of cases) {
    for (const time of ['01:00', '01:59', '02:00', '03:30', '12:00', '23:59']) {
      const s = spacetime(`${day}T${time}:00`, zone)
      const minute = time.slice(3)
      t.equal(s.hour(0).iso(), `${day}T01:${minute}:00.000${offset}`, `${zone} ${time} hour(0) stays on the day`)
      t.equal(s.time('12:20am').iso(), `${day}T01:20:00.000${offset}`, `${zone} ${time} time() stays on the day`)
    }
  }
  t.end()
})

test('reaching a day without a midnight', (t) => {
  pinZones(t)
  for (const [zone, day, offset] of cases) {
    const [year, month, date] = day.split('-').map(Number)
    const want = `${day}T01:20:00.000${offset}`
    const ordinal = spacetime(`${day}T12:00:00`, zone).dayOfYear()
    t.equal(spacetime(`${year}-01-15T00:20:00`, zone).dayOfYear(ordinal).iso(), want, `${zone} dayOfYear()`)
    t.equal(spacetime([year, month - 1, date, 0, 20], zone).iso(), want, `${zone} array input`)
    t.equal(spacetime(`${day}T00:20:00`, zone).iso(), want, `${zone} iso input`)
    t.equal(spacetime(`${day}T12:00:00`, zone).subtract(1, 'year').time('12:20am').add(1, 'year').iso(), want, `${zone} add a year`)
  }
  t.end()
})

test('setting the hour still crosses ordinary clock changes', (t) => {
  const clock = spacetime(null, 'UTC')
  const original = clock.timezones
  clock.timezones = { ...original, 'america/new_york': { offset: -4, hem: 'n', dst: '03/08:02->11/01:02' } }
  t.teardown(() => { clock.timezones = original })
  const spring = spacetime('2026-03-08T12:15:00', 'America/New_York')
  t.equal(spring.hour(0).iso(), '2026-03-08T00:15:00.000-05:00', 'back before the gap')
  t.equal(spring.hour(0).hour(23).iso(), '2026-03-08T23:15:00.000-04:00', 'forward over the gap')
  const fall = spacetime('2026-11-01T12:15:00', 'America/New_York')
  t.equal(fall.hour(0).iso(), '2026-11-01T00:15:00.000-04:00', 'back before the repeated hour')
  t.equal(fall.hour(0).hour(23).iso(), '2026-11-01T23:15:00.000-05:00', 'forward over the repeated hour')
  t.end()
})
