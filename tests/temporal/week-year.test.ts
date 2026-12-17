import test from 'tape'
import spacetime from '../../src/temporal/index.ts'

test('temporal weekYear', (t) => {
  const table: [string, number][] = [['2021-01-01', 2020], ['2021-01-03', 2020], ['2021-01-04', 2021], ['2024-12-30', 2025], ['2024-12-31', 2025], ['2024-12-29', 2024], ['2020-12-31', 2020], ['2016-01-01', 2015], ['2017-04-03', 2017]]
  table.forEach(([date, year]) => {
    t.equal(spacetime(date, 'UTC').weekYear(), year, date)
  })
  t.end()
})

test('temporal usWeekYear', (t) => {
  const table: [string, number][] = [['2028-12-31', 2029], ['2028-12-30', 2028], ['2024-12-29', 2025], ['2021-01-01', 2021], ['2017-04-03', 2017]]
  table.forEach(([date, year]) => {
    t.equal(spacetime(date, 'UTC').usWeekYear(), year, date)
  })
  t.end()
})

test('temporal week-year formats', (t) => {
  const s = spacetime('2021-01-01', 'UTC')
  t.equal(s.format('iso-week-date'), '2020-W53-5', 'iso-week-date')
  t.equal(s.format('iso-week-year'), '2020', 'iso-week-year')
  t.equal(s.unixFmt("RRRR-'W'WW-i"), '2020-W53-5', 'RRRR')
  t.equal(s.unixFmt('gggg'), '2021', 'gggg')
  t.end()
})
