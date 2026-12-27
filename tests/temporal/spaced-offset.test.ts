import test from 'tape'
import spacetime from '../../src/temporal/index.ts'

const options = { skip: !globalThis.Temporal }

test('Temporal parsing: an offset after a space sets the moment', options, t => {
  const local = Date.UTC(2019, 5, 28, 16, 26, 14)
  for (const [input, offset] of [
    ['Fri, 28 Jun 2019 16:26:14 -0500', -5],
    ['Fri, 28 Jun 2019 16:26:14 +0000 (UTC)', 0],
    ['2019-06-28 16:26:14 +0530', 5.5],
    ['2019-06-28 16:26:14 UTC', 0],
    ['Fri Jun 28 16:26:14 2019 -0700', -7],
    ['Fri Jun 28 16:26:14 UTC 2019', 0]
  ] as const) {
    const want = local - offset * 60 * 60 * 1000
    t.equal(spacetime(input).epoch, want, `'${input}'`)
    t.equal(spacetime(input).offset(), offset * 60, `'${input}' is shown at its own offset`)
    t.equal(spacetime(input, 'Asia/Tokyo').epoch, want, `'${input}' in Tokyo`)
    t.equal(spacetime(input, 'Asia/Tokyo').tz, 'Asia/Tokyo', `'${input}' is shown in Tokyo`)
  }
  t.equal(spacetime('28 Jun 2019 16:26:14 +2500').isValid(), false, 'an invalid offset')
  t.end()
})
