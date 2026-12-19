import test from 'tape'
import spacetime from '../_lib/index.ts'

// Date.toUTCString() and http dates give the time in GMT - 'Fri, 28 Jun 2019 16:26:14 GMT'
const want = Date.UTC(2019, 5, 28, 16, 26, 14)
const inputs = [
  new Date(want).toUTCString(),
  '28 Jun 2019 16:26:14 GMT',
  'Jun 28 2019 16:26:14 GMT',
  'June 28, 2019 16:26:14 gmt',
  '6/28/2019 16:26:14 GMT'
]

test('a time written in GMT is that moment, in any given timezone', (t) => {
  for (const input of inputs) {
    for (const zone of ['America/New_York', 'Asia/Tokyo', 'Asia/Kolkata']) {
      const s = spacetime(input, zone)
      t.equal(s.epoch, want, `'${input}' from ${zone}`)
      t.equal(s.tz, zone.toLowerCase(), `'${input}' is shown in ${zone}`)
    }
  }
  t.end()
})

test('a time written in GMT is read like GMT+0000', (t) => {
  const numeric = spacetime('Jun 28 2019 16:26:14 GMT+0000')
  for (const input of inputs) {
    const s = spacetime(input)
    t.equal(s.epoch, numeric.epoch, `'${input}' epoch`)
    t.equal(s.tz, numeric.tz, `'${input}' timezone`)
  }
  t.end()
})

test('a time without GMT is still a local time', (t) => {
  const s = spacetime('28 Jun 2019 16:26:14', 'America/New_York')
  t.equal(s.iso(), '2019-06-28T16:26:14.000-04:00', 'local clock')
  t.end()
})
