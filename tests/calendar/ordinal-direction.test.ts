import test from 'tape'
import spacetime from '../_lib/index.ts'

test('dayOfYear keeps the ordinal when direction crosses a leap year', (t) => {
  const forward = spacetime('2027-04-20T10:30:15.250', 'UTC')
  const backward = spacetime('2029-01-20T10:30:15.250', 'UTC')
  t.equal(forward.dayOfYear(60, true).iso(), '2028-02-29T10:30:15.250Z', 'forward into a leap year')
  t.equal(backward.dayOfYear(60, false).iso(), '2028-02-29T10:30:15.250Z', 'backward into a leap year')
  t.equal(
    spacetime('2028-04-20T10:30:15.250', 'UTC').dayOfYear(60, true).iso(),
    '2029-03-01T10:30:15.250Z',
    'forward out of a leap year'
  )
  t.equal(forward.dayOfYear(60).iso(), '2027-03-01T10:30:15.250Z', 'undirected setter stays in the current year')
  t.end()
})
