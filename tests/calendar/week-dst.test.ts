import test from 'tape'
import spacetime from '../_lib/index.ts'

test('whole weeks preserve the local date across a midnight DST gap', (t) => {
  const beirut = spacetime('2027-03-21T00:00:00', 'Asia/Beirut')
  const santiago = spacetime('2027-08-29T00:00:00', 'America/Santiago')
  t.equal(beirut.add(1, 'week').iso(), '2027-03-28T01:00:00.000+03:00', 'forward within a month')
  t.equal(santiago.add(1, 'week').iso(), '2027-09-05T01:00:00.000-03:00', 'forward across months')
  t.equal(
    spacetime('2027-09-12T00:00:00', 'America/Santiago').subtract(1, 'week').iso(),
    '2027-09-05T01:00:00.000-03:00',
    'backward to the DST change'
  )

  const midweek = spacetime('2027-03-24T12:00:00', 'Asia/Beirut').weekStart('sunday')
  t.equal(midweek.endOf('week').iso(), '2027-03-27T23:59:59.999+02:00', 'last instant of the previous week')
  t.end()
})
