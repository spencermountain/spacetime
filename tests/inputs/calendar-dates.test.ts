import test from 'tape'
import spacetime from '../_lib/index.ts'

test('dates without separators, like in calendar files', (t) => {
  // DTSTART:20261225T143000Z
  let s = spacetime('20261225T143000Z')
  t.equal(s.iso(), '2026-12-25T14:30:00.000Z', 'utc')
  s = spacetime('20261225T143000Z', 'Asia/Tokyo')
  t.equal(s.iso(), '2026-12-25T23:30:00.000+09:00', 'utc, shown in a given timezone')
  // DTSTART;TZID=America/New_York:20261225T143005
  s = spacetime('20261225T143005', 'America/New_York')
  t.equal(s.iso(), '2026-12-25T14:30:05.000-05:00', 'local time')
  // DTSTART;VALUE=DATE:20261225
  s = spacetime('20261225', 'America/New_York')
  t.equal(s.iso(), '2026-12-25T00:00:00.000-05:00', 'whole day')

  s = spacetime('20261225T1430+0530')
  t.equal(s.iso(), '2026-12-25T14:30:00.000+05:30', 'offset, and no seconds')
  s = spacetime('20240229', 'UTC')
  t.equal(s.format('iso-short'), '2024-02-29', 'leap day')
  t.end()
})

test('impossible dates without separators are invalid', (t) => {
  const inputs = ['20261325', '20260230', '20261200', '20261225T250000Z', '20261225T146000', '20261225T14', '202612250', '20261225143000']
  inputs.forEach((str) => {
    t.equal(spacetime(str, 'UTC').isValid(), false, str)
  })
  t.end()
})
