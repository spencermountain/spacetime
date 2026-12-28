import test from 'tape'
import spacetime from '../../src/temporal/index.ts'

const options = { skip: !globalThis.Temporal }

test('Temporal parsing: dates without separators, like in calendar files', options, (t) => {
  t.equal(spacetime('20261225T143000Z', 'Asia/Tokyo').iso(), '2026-12-25T23:30:00.000+09:00', 'utc')
  t.equal(spacetime('20261225T143005', 'America/New_York').iso(), '2026-12-25T14:30:05.000-05:00', 'local time')
  t.equal(spacetime('20261225', 'America/New_York').iso(), '2026-12-25T00:00:00.000-05:00', 'whole day')
  t.equal(spacetime('20260230', 'UTC').isValid(), false, 'an impossible date')
  t.end()
})
