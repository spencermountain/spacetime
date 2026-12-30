import test from 'tape'
import spacetime from 'spacetime'
import daylight from '../src/index.js'
spacetime.extend(daylight)

const round = (pos) => [Math.round(pos.altitude), Math.round(pos.azimuth)]

// altitudes and azimuths agree with the navy.mil almanac
test('sunPosition on the equator and the prime meridian', (t) => {
  const s = spacetime('2018-06-21T09:00:00', 'UTC')
  t.deepEqual(round(s.sunPosition(51.48, 0)), [45, -69], 'greenwich')
  t.deepEqual(round(s.sunPosition(0, 0)), [40, -121], 'both are zero')
  t.deepEqual(round(s.add(4, 'hours').sunPosition(0, -78.5)), [24, -116], 'equator')
  t.end()
})

test('sunPosition without a usable location is still empty', (t) => {
  const s = spacetime('2018-06-21T09:00:00', 'UTC')
  t.deepEqual(s.sunPosition(null, null), {}, 'null')
  t.deepEqual(s.sunPosition(NaN, 0), {}, 'NaN')
  t.end()
})
