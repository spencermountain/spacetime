import test from 'tape'
import spacetime from '../../src/temporal/index.ts'

const options = { skip: !globalThis.Temporal }

test('temporal usWeek', options, (t) => {
  const table: [string, number][] = [['2021-01-01', 1], ['2021-01-03', 2], ['2023-01-01', 1], ['2024-01-07', 2], ['2024-12-31', 1], ['2028-12-31', 1], ['2028-12-30', 53], ['2020-12-27', 1], ['2020-12-26', 52], ['2017-04-03', 14]]
  table.forEach(([date, week]) => {
    t.equal(spacetime(date, 'UTC').usWeek(), week, date)
  })
  t.equal(spacetime('2021-06-01', 'UTC').usWeek(1).format('iso-short'), '2020-12-27', 'setter: 2021 week 1')
  t.equal(spacetime('2021-06-01', 'UTC').usWeek(2).format('iso-short'), '2021-01-03', 'setter: 2021 week 2')
  t.equal(spacetime('2028-06-01', 'UTC').usWeek(53).format('iso-short'), '2028-12-24', 'setter: 2028 week 53')
  t.equal(spacetime('2020-12-30', 'UTC').usWeek(1).format('iso-short'), '2020-12-27', 'setter: late december week 1 stays in its week')
  const s = spacetime('2021-01-01', 'UTC')
  t.equal(s.format('us-week'), '1', 'us-week')
  t.equal(s.format('us-week-pad'), '01', 'us-week-pad')
  t.equal(s.unixFmt('w'), '1', 'unix w')
  t.equal(s.unixFmt('W'), '53', 'unix W')
  t.equal(spacetime('2020-12-27', 'UTC').unixFmt('w'), '1', 'late december straddling week is week 1, like moment')
  t.end()
})
