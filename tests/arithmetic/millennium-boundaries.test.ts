import test from 'tape'
import spacetime from '../_lib/index.ts'

test('millennium boundaries', (t) => {
  const s = spacetime('2026-06-15 13:47:32', 'America/New_York')
  t.equal(s.startOf('millennium').iso(), '2000-01-01T00:00:00.000-05:00', 'startOf millennium')
  t.equal(s.endOf('millennium').iso(), '2999-12-31T23:59:59.999-05:00', 'endOf millennium')
  t.equal(s.floor('millennium').iso(), s.startOf('millennium').iso(), 'floor millennium')
  t.equal(s.ceil('millennium').iso(), '3000-01-01T00:00:00.000-05:00', 'ceil millennium')
  t.equal(s.nearest('millennium').iso(), '2000-01-01T00:00:00.000-05:00', 'nearest millennium')
  t.equal(spacetime('2600-06-15', 'UTC').nearest('millennium').iso(), '3000-01-01T00:00:00.000Z', 'nearest millennium, later half')
  t.end()
})

test('isSame and progress by millennium', (t) => {
  const s = spacetime('2026-06-15', 'UTC')
  t.equal(s.isSame(spacetime('2999-12-31', 'UTC'), 'millennium'), true, 'same millennium')
  t.equal(s.isSame(spacetime('1999-12-31', 'UTC'), 'millennium'), false, 'previous millennium')
  t.equal(s.isSame(spacetime('3000-01-01', 'UTC'), 'millenniums'), false, 'next millennium, plural')
  t.equal(spacetime('2500-01-01', 'UTC').progress('millennium'), 0.5, 'halfway through the millennium')
  t.equal(spacetime('2000-01-01', 'UTC').progress('millennium'), 0, 'millennium start')
  t.equal(s.progress().millennium, s.progress('millennium'), 'progress object includes millennium')
  t.end()
})
