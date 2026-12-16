import test from 'tape'
import spacetime from '../_lib/index.ts'

// [date, iso week] - taken from the ISO-8601 calendar
const table: [string, number][] = [
  // 2020 has 53 iso weeks; 2021 starts on a friday
  ['2020-12-28', 53],
  ['2020-12-31', 53],
  ['2021-01-01', 53],
  ['2021-01-03', 53],
  ['2021-01-04', 1],
  ['2021-01-10', 1],
  ['2021-01-11', 2],
  // 2023 starts on a sunday
  ['2023-01-01', 52],
  ['2023-01-02', 1],
  // week 1 of 2025 starts in 2024
  ['2024-12-29', 52],
  ['2024-12-30', 1],
  ['2024-12-31', 1],
  ['2025-12-29', 1],
  ['2026-01-01', 1],
  // 2015 and 2009 have 53 iso weeks
  ['2015-12-31', 53],
  ['2016-01-03', 53],
  ['2016-01-04', 1],
  ['2009-12-31', 53],
  ['2010-01-03', 53],
  ['2008-12-29', 1],
  // mid-year
  ['2017-01-01', 52],
  ['2017-04-03', 14],
  ['2024-06-15', 24],
  ['2024-12-25', 52]
]

test('isoWeek boundaries', (t) => {
  table.forEach(([date, week]) => {
    t.equal(spacetime(date, 'UTC').isoWeek(), week, date)
  })
  t.end()
})

test('isoWeek uses the local calendar date', (t) => {
  // late sunday night in london is already monday in tokyo
  const s = spacetime('2021-01-03T23:30:00', 'Europe/London')
  t.equal(s.isoWeek(), 53, 'sunday in london is week 53')
  t.equal(s.goto('Asia/Tokyo').isoWeek(), 1, 'same instant is week 1 in tokyo')
  // same wall-clock date gives the same week in every zone
  const zones = ['Pacific/Auckland', 'Asia/Kolkata', 'America/Sao_Paulo', 'Pacific/Honolulu']
  zones.forEach((tz) => {
    t.equal(spacetime('2021-01-01', tz).isoWeek(), 53, tz)
  })
  t.end()
})

test('isoWeek across dst changes', (t) => {
  // jan 1 2024 is a monday, so weeks count plainly from there
  t.equal(spacetime('2024-03-31 1:30am', 'Europe/London').isoWeek(), 13, 'before spring-forward')
  t.equal(spacetime('2024-03-31 11:30pm', 'Europe/London').isoWeek(), 13, 'after spring-forward')
  t.equal(spacetime('2024-11-03 1:30am', 'America/New_York').isoWeek(), 44, 'before fall-back')
  t.equal(spacetime('2024-11-03 11:30pm', 'America/New_York').isoWeek(), 44, 'after fall-back')
  t.end()
})

test('isoWeek format tokens', (t) => {
  const s = spacetime('2021-01-04', 'UTC')
  t.equal(s.format('iso-week'), '1', 'iso-week is not padded')
  t.equal(s.format('{iso-week}'), '1', 'iso-week in a template')
  t.equal(s.format('iso-week-pad'), '01', 'iso-week-pad')
  t.equal(s.format('{iso-year}-W{iso-week-pad}'), '2021-W01', 'template')
  t.equal(s.unixFmt('W'), '1', 'unix W')
  t.equal(s.unixFmt('WW'), '01', 'unix WW')
  const late = spacetime('2020-12-31', 'UTC')
  t.equal(late.format('iso-week'), '53', 'week 53')
  t.equal(late.unixFmt('WW'), '53', 'unix WW 53')
  // existing week tokens are unchanged
  t.equal(late.unixFmt('w'), String(late.week()), 'unix w still uses week()')
  t.end()
})
