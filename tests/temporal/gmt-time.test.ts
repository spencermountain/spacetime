import test from 'tape'
import spacetime from '../../src/temporal/index.ts'

const options = { skip: !globalThis.Temporal }

test('Temporal entry: a time written in GMT is read like GMT+0000', options, (t) => {
  const want = Date.UTC(2019, 5, 28, 16, 26, 14)
  const numeric = spacetime('Jun 28 2019 16:26:14 GMT+0000')
  const inputs = [
    new Date(want).toUTCString(),
    '28 Jun 2019 16:26:14 GMT',
    'Jun 28 2019 16:26:14 GMT',
    '6/28/2019 16:26:14 GMT'
  ]
  for (const input of inputs) {
    const given = spacetime(input, 'America/New_York')
    t.equal(given.epoch, want, `'${input}' from America/New_York`)
    t.equal(given.tz, 'America/New_York', `'${input}' is shown in America/New_York`)
    const own = spacetime(input)
    t.equal(own.epoch, want, `'${input}' epoch`)
    t.equal(own.tz, numeric.tz, `'${input}' timezone`)
  }
  t.end()
})
