import test from 'tape'
import spacetime from '../_lib/index.ts'

test('millennium boundaries', (t) => {
  const s = spacetime('2026-06-15 13:47:32', 'America/New_York')
  t.equal(s.startOf('millennium').iso(), '2000-01-01T00:00:00.000-05:00', 'startOf millennium')
  t.equal(s.endOf('millennium').iso(), '2999-12-31T23:59:59.999-05:00', 'endOf millennium')
  t.equal(s.floor('millennium').iso(), s.startOf('millennium').iso(), 'floor millennium')
  t.equal(s.ceil('millennium').iso(), '3000-01-01T00:00:00.000-05:00', 'ceil millennium')
  t.end()
})

test('isSame by millennium', (t) => {
  const s = spacetime('2026-06-15', 'UTC')
  t.equal(s.isSame(spacetime('2999-12-31', 'UTC'), 'millennium'), true, 'same millennium')
  t.equal(s.isSame(spacetime('1999-12-31', 'UTC'), 'millennium'), false, 'previous millennium')
  t.equal(s.isSame(spacetime('3000-01-01', 'UTC'), 'millenniums'), false, 'next millennium, plural')
  t.end()
})
