import test from 'tape'
import spacetime from '../_lib/index.ts'

// 28 Jun 2019 16:26:14, written at each offset
const local = Date.UTC(2019, 5, 28, 16, 26, 14)
const hour = 60 * 60 * 1000

const inputs: [string, number][] = [
  // emails and rss feeds
  ['Fri, 28 Jun 2019 16:26:14 +0000', 0],
  ['Fri, 28 Jun 2019 16:26:14 -0500', -5],
  ['28 Jun 2019 16:26:14 +0530', 5.5],
  ['Fri, 28 Jun 2019 16:26:14 +0000 (UTC)', 0],
  ['Fri, 28 Jun 2019 16:26:14 UTC', 0],
  // git and ruby
  ['2019-06-28 16:26:14 +0200', 2],
  ['2019-06-28 16:26:14 -03:30', -3.5],
  ['2019-06-28 16:26:14 UTC', 0],
  ['2019-06-28 16:26:14 GMT', 0],
  ['2019-06-28 16:26:14.000 Z', 0],
  ['2019/06/28 16:26:14 -07', -7],
  ['Fri Jun 28 16:26:14 2019 -0700', -7],
  ['Fri Jun 28 16:26:14 -0700 2019', -7],
  ['Fri Jun 28 16:26:14 +0000 2019', 0],
  // the unix date command
  ['Fri Jun 28 16:26:14 UTC 2019', 0],
  ['6/28/2019, 16:26:14 UTC', 0],
  ['June 28, 2019 16:26:14 utc', 0]
]

test('an offset after a space sets the moment, in any given timezone', (t) => {
  for (const [input, offset] of inputs) {
    const want = local - offset * hour
    for (const zone of ['America/New_York', 'Asia/Kolkata']) {
      const s = spacetime(input, zone)
      t.equal(s.epoch, want, `'${input}' from ${zone}`)
      t.equal(s.tz, zone.toLowerCase(), `'${input}' is shown in ${zone}`)
    }
    const s = spacetime(input)
    t.equal(s.epoch, want, `'${input}' without a timezone`)
    t.equal(s.offset(), offset * 60, `'${input}' is shown at its own offset`)
  }
  t.end()
})

test('an offset after a space is read like one without', (t) => {
  for (const offset of ['Z', '+0000', '-0500', '+05:30', '-07']) {
    const spaced = spacetime(`2019-06-28 16:26:14 ${offset}`)
    const joined = spacetime(`2019-06-28T16:26:14${offset}`)
    t.equal(spaced.epoch, joined.epoch, `${offset} epoch`)
    t.equal(spaced.tz, joined.tz, `${offset} timezone`)
  }
  t.end()
})

test('am and pm before an offset', (t) => {
  const want = Date.UTC(2019, 5, 28, 16, 26)
  for (const input of ['June 28, 2019 4:26 PM UTC', '6/28/2019, 4:26 PM GMT', '28 Jun 2019 11:26 am -0500']) {
    t.equal(spacetime(input, 'Asia/Tokyo').epoch, want, input)
  }
  t.end()
})

test('invalid offsets after a space do not become a local time', (t) => {
  for (const offset of ['+0160', '-2500', '+99', '+5', '+123', '+01:2', 'nope']) {
    const input = `28 Jun 2019 16:26:14 ${offset}`
    t.equal(spacetime(input, 'UTC').isValid(), false, input)
  }
  t.equal(spacetime('28 Jun 2019 UTC', 'UTC').isValid(), false, 'an offset needs a time')
  t.equal(spacetime('28 Jun 2019 16:26:14', 'America/New_York').epoch, local + 4 * hour, 'no offset is still a local time')
  t.end()
})
