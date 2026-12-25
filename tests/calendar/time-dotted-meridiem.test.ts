import test from 'tape'
import spacetime from '../_lib/index.ts'

test('time setter accepts dotted am/pm', (t) => {
  const s = spacetime('2026-01-15T09:30:45.123', 'UTC')
  const cases = [
    ['5:30 p.m.', '2026-01-15T17:30:00.000Z'],
    ['5:30 P.M.', '2026-01-15T17:30:00.000Z'],
    ['5:30p.m.', '2026-01-15T17:30:00.000Z'],
    ['5:30 p.m', '2026-01-15T17:30:00.000Z'],
    ['5:30:20 p.m.', '2026-01-15T17:30:20.000Z'],
    ['5:30 a.m.', '2026-01-15T05:30:00.000Z'],
    ['12:15 a.m.', '2026-01-15T00:15:00.000Z'],
    ['12:15 p.m.', '2026-01-15T12:15:00.000Z'],
    ['5 p.m.', '2026-01-15T17:00:00.000Z'],
    ['5p.m.', '2026-01-15T17:00:00.000Z']
  ]
  cases.forEach(([input, expected]) => {
    t.equal(s.time(input).iso(), expected, `'${input}'`)
  })
  t.equal(s.time('5:30 a.m.', true).iso(), '2026-01-16T05:30:00.000Z', 'forward direction is preserved')
  t.equal(s.time('5:30 p.m.', false).iso(), '2026-01-14T17:30:00.000Z', 'backward direction is preserved')
  t.equal(s.iso(), '2026-01-15T09:30:45.123Z', 'original unchanged')
  t.end()
})
