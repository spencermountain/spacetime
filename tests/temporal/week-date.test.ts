import test from 'tape'
import spacetime from '../../src/temporal/index.ts'

const options = { skip: !globalThis.Temporal }

test('temporal iso week-date parsing', options, (t) => {
  t.equal(spacetime('2017-W14-1', 'UTC').format('iso-short'), '2017-04-03', '2017-W14-1')
  t.equal(spacetime('2020-W53-5', 'UTC').format('iso-short'), '2021-01-01', '2020-W53-5')
  t.equal(spacetime('2025-W01-2', 'UTC').format('iso-short'), '2024-12-31', '2025-W01-2')
  t.equal(spacetime('2017-W14-1T10:30:00Z', 'America/New_York').hour(), 6, 'with a time and offset')
  t.equal(spacetime('2021-W53-1', 'UTC').isValid(), false, 'invalid week')
  t.end()
})
