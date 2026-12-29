import test from 'tape'
import spacetime from 'spacetime'
import daylight from '../src/index.js'
// import daylight from '../builds/spacetime-daylight.mjs'
spacetime.extend(daylight)

test('day-length-winter', function (t) {
  const s = spacetime('December 16 2018')
  const newYork = s.daylight(42.7235, -73.6931)
  t.equal(newYork.duration.human.hours, 9, 'short-days in NY')
  const equator = s.daylight(0, 0)
  t.equal(equator.duration.human.hours, 12, 'medium-days in equator')
  t.end()
})

test('day-length-summer', function (t) {
  const s = spacetime('June 21 2018')
  const newYork = s.daylight(42.7235, -73.6931)
  t.equal(newYork.duration.human.hours, 15, 'long-days in NY')
  const equator = s.daylight(0, 0)
  t.equal(equator.duration.human.hours, 12, 'medium-days in equator')
  t.end()
})

test('using-point()-winter', function (t) {
  let s = spacetime('December 16 2018', 'Canada/Eastern')
  const newYork = s.daylight()
  t.equal(newYork.duration.human.hours, 8, 'short-days in Toronto')
  s = s.goto('Africa/Freetown')
  const equator = s.daylight()
  t.equal(equator.duration.human.hours, 11, 'medium-days in sierra-leone')
  t.end()
})

test('using-point()-summer', function (t) {
  let s = spacetime('June 21 2018', 'Canada/Eastern')
  const newYork = s.daylight()
  t.equal(newYork.duration.human.hours, 15, 'long-days in Toronto')
  s = s.goto('Africa/Freetown')
  const equator = s.daylight()
  t.equal(equator.duration.human.hours, 12, 'medium-days in sierra-leone')
  t.end()
})

test('dawn and dusk use the given location', function (t) {
  const s = spacetime('June 21 2018 12:00pm', 'America/New_York')
  // navy.mil has 5:36am, 5:58am, 6:05pm and 6:28pm; suncalc runs about a minute later
  const equator = s.daylight(0, 0)
  t.equal(equator.dawn, '5:36am', 'dawn at 0,0')
  t.equal(equator.sunrise, '5:59am', 'sunrise at 0,0')
  t.equal(equator.sunset, '6:06pm', 'sunset at 0,0')
  t.equal(equator.dusk, '6:29pm', 'dusk at 0,0')

  // 5:45am at 0,0 - still night in New York
  const early = s.time('1:45am').daylight(0, 0)
  t.equal(early.current.status, 'dawn', 'status at 0,0')
  t.end()
})

test('no dawn or dusk in a northern summer', function (t) {
  // in Umeå, the sun sets at 11:07pm and rises at 2:14am, with twilight in between
  const s = spacetime('June 21 2018 12:00pm', 'Europe/Stockholm')
  const umea = s.daylight(63.83, 20.26)
  t.equal(umea.dawn, '', 'no dawn in umea')
  t.equal(umea.dusk, '', 'no dusk in umea')
  t.equal(s.time('1:30am').daylight(63.83, 20.26).current.status, 'dawn', 'before sunrise in umea')
  t.equal(s.time('11:50pm').daylight(63.83, 20.26).current.status, 'dusk', 'after sunset in umea')
  t.end()
})
