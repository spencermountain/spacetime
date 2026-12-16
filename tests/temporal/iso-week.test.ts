import test from 'tape'
import spacetime from '../../src/temporal/index.ts'

const options = { skip: !globalThis.Temporal }

test('temporal isoWeek', options, (t) => {
  const table: [string, number][] = [['2020-12-31', 53], ['2021-01-01', 53], ['2021-01-04', 1], ['2023-01-01', 52], ['2024-12-30', 1], ['2017-04-03', 14]]
  table.forEach(([date, week]) => {
    const s = spacetime(date, 'UTC')
    t.equal(s.isoWeek(), week, date)
    t.equal(s.isoWeek(), s.week(), `${date} matches week()`)
  })
  const s = spacetime('2021-01-04', 'UTC')
  t.equal(s.format('iso-week'), '1', 'iso-week')
  t.equal(s.format('iso-week-pad'), '01', 'iso-week-pad')
  t.equal(s.unixFmt('WW'), '01', 'unix WW')
  t.end()
})
