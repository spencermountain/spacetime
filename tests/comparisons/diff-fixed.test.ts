import test from 'tape'
import spacetime from '../_lib/index.ts'

test('fixed-unit diffs skip calendar arithmetic', (t) => {
  const a = spacetime(0, 'UTC')
  const b = spacetime(4019999, 'Asia/Tokyo')
  const add = a.add.bind(a)
  let calls = 0
  a.add = (n, unit) => {
    calls += 1
    return add(n, unit)
  }
  t.equal(a.diff(b, 'milliseconds'), 4019999)
  t.equal(a.diff(b, 'second'), 4019)
  t.equal(a.diff(b, 'mins'), 66)
  t.equal(a.diff(b, 'hours'), 1)
  t.equal(a.diff(b, 'quarter-hour'), 4)
  t.equal(calls, 0, 'no calendar additions')
  t.end()
})

test('fixed-unit diffs preserve zero signs and invalid inputs', (t) => {
  const a = spacetime(1, 'UTC')
  t.ok(Object.is(a.diff(0, 'seconds'), -0), 'reversed subsecond')
  t.ok(Object.is(a.diff(0, 'quarterHour'), 0), 'scaled zero is positive')
  t.ok(Number.isNaN(a.diff(new Date(NaN), 'minutes')), 'invalid date')
  t.end()
})
