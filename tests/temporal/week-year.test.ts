import test from 'tape'
import spacetime from '../../src/temporal/index.ts'

const options = { skip: !globalThis.Temporal }

test('temporal weekYear', options, (t) => {
  const table: [string, number][] = [['2021-01-01', 2020], ['2021-01-03', 2020], ['2021-01-04', 2021], ['2024-12-30', 2025], ['2024-12-31', 2025], ['2024-12-29', 2024], ['2020-12-31', 2020], ['2016-01-01', 2015], ['2017-04-03', 2017]]
  table.forEach(([date, year]) => {
    t.equal(spacetime(date, 'UTC').weekYear(), year, date)
  })
  t.end()
})

test('temporal usWeekYear', options, (t) => {
  const table: [string, number][] = [['2028-12-31', 2029], ['2028-12-30', 2028], ['2024-12-29', 2025], ['2021-01-01', 2021], ['2017-04-03', 2017]]
  table.forEach(([date, year]) => {
    t.equal(spacetime(date, 'UTC').usWeekYear(), year, date)
  })
  t.end()
})

test('temporal week-year formats', options, (t) => {
  const s = spacetime('2021-01-01', 'UTC')
  t.equal(s.format('iso-week-date'), '2020-W53-5', 'iso-week-date')
  t.equal(s.format('iso-week-year'), '2020', 'iso-week-year')
  t.equal(s.unixFmt("RRRR-'W'WW-i"), '2020-W53-5', 'RRRR')
  t.equal(s.unixFmt('gggg'), '2021', 'gggg')
  t.end()
})

test('temporal week-year setters', options, (t) => {
  const s = spacetime('2017-04-03 15:45:30', 'UTC')
  t.equal(s.weekYear(2020).format('{iso-week-date} {time-24}'), '2020-W14-1 15:45', 'weekYear setter')
  t.equal(spacetime('2021-01-01', 'UTC').weekYear(2021).format('iso-short'), '2021-12-31', 'week 53 clamps to 52')
  t.equal(spacetime('2024-12-31', 'UTC').weekYear(2024).format('iso-short'), '2024-01-02', 'back into week 1')
  t.equal(s.usWeekYear(2020).format('{iso-short} {time-24}'), '2020-03-30 15:45', 'usWeekYear setter')
  t.equal(spacetime('2028-12-31', 'UTC').usWeekYear(2030).format('iso-short'), '2029-12-30', 'us week 1 sunday')
  t.equal(spacetime('2028-12-30', 'UTC').usWeekYear(2029).format('iso-short'), '2029-12-29', 'us week 53 clamps')
  t.end()
})
