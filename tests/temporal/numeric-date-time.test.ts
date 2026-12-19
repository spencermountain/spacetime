import test from 'tape'
import spacetime from '../../src/temporal/index.ts'

const options = { skip: !globalThis.Temporal }

test('Temporal entry: a 24-hour time after a numeric date', options, (t) => {
  t.equal(spacetime('1/15/2025 15:44:49', 'UTC').iso(), '2025-01-15T15:44:49.000Z', 'mdy')
  t.equal(spacetime('15/01/2025, 15:44:49', 'UTC', { dmy: true }).iso(), '2025-01-15T15:44:49.000Z', 'dmy')
  t.equal(spacetime('1/15/2025 3:44:49 pm', 'UTC').iso(), '2025-01-15T15:44:49.000Z', 'pm')
  t.end()
})
