import test from 'tape'
import spacetime from '../../src/temporal/index.ts'

const options = { skip: !globalThis.Temporal }

test('Temporal entry: an hour with am/pm after a numeric date', options, (t) => {
  t.equal(spacetime('1/15/2025 5pm', 'UTC').iso(), '2025-01-15T17:00:00.000Z', 'mdy')
  t.equal(spacetime('15/01/2025, 5pm', 'UTC', { dmy: true }).iso(), '2025-01-15T17:00:00.000Z', 'dmy')
  t.equal(spacetime('1/15/2025 13pm', 'UTC').isValid(), false, '13pm')
  t.end()
})
