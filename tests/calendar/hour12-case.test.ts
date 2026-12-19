import test from 'tape'
import spacetime from '../_lib/index.ts'

test('hour12 setter ignores case and surrounding whitespace', (t) => {
  const s = spacetime('2026-01-15T09:30:45.123', 'UTC')
  const cases = [
    ['3PM', '2026-01-15T15:30:45.123Z'],
    ['3Pm', '2026-01-15T15:30:45.123Z'],
    [' 3pm ', '2026-01-15T15:30:45.123Z'],
    ['12AM', '2026-01-15T00:30:45.123Z'],
    ['12PM', '2026-01-15T12:30:45.123Z'],
    [' 11AM ', '2026-01-15T11:30:45.123Z']
  ]
  cases.forEach(([input, expected]) => {
    t.equal(s.hour12(input).iso(), expected, `'${input}'`)
  })
  t.equal(s.h12('3PM').iso(), '2026-01-15T15:30:45.123Z', 'h12 alias')
  t.equal(s.hour12('12AM', true).iso(), '2026-01-16T00:30:45.123Z', 'forward direction is preserved')
  t.equal(s.iso(), '2026-01-15T09:30:45.123Z', 'original unchanged')
  t.end()
})
