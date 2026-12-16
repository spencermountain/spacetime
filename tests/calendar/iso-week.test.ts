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
  // 2022 starts on a saturday, 2023 on a sunday
  ['2022-01-01', 52],
  ['2022-01-02', 52],
  ['2022-01-03', 1],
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

test('week is iso-8601 at year boundaries', (t) => {
  table.forEach(([date, week]) => {
    t.equal(spacetime(date, 'UTC').week(), week, date)
  })
  t.end()
})

test('week uses the local calendar date', (t) => {
  // late sunday night in london is already monday in tokyo
  const s = spacetime('2021-01-03T23:30:00', 'Europe/London')
  t.equal(s.week(), 53, 'sunday in london is week 53')
  t.equal(s.goto('Asia/Tokyo').week(), 1, 'same instant is week 1 in tokyo')
  // same wall-clock date gives the same week in every zone
  const zones = ['Pacific/Auckland', 'Asia/Kolkata', 'America/Sao_Paulo', 'Pacific/Honolulu']
  zones.forEach((tz) => {
    t.equal(spacetime('2021-01-01', tz).week(), 53, tz)
  })
  t.end()
})

test('week ignores weekStart', (t) => {
  const sun = spacetime('2021-01-03', 'UTC', { weekStart: 0 })
  t.equal(sun.week(), 53, 'sunday-start week() still iso')
  t.equal(spacetime('2024-06-16', 'UTC', { weekStart: 0 }).week(), 24, 'mid-year sunday')
  t.end()
})

test('week across dst changes', (t) => {
  // jan 1 2024 is a monday, so weeks count plainly from there
  t.equal(spacetime('2024-03-31 1:30am', 'Europe/London').week(), 13, 'before spring-forward')
  t.equal(spacetime('2024-03-31 11:30pm', 'Europe/London').week(), 13, 'after spring-forward')
  t.equal(spacetime('2024-11-03 1:30am', 'America/New_York').week(), 44, 'before fall-back')
  t.equal(spacetime('2024-11-03 11:30pm', 'America/New_York').week(), 44, 'after fall-back')
  t.end()
})

test('week setter still lands on iso week 1', (t) => {
  t.equal(spacetime('2021-06-01', 'UTC').week(1).format('iso-short'), '2021-01-04', '2021 week 1 starts jan 4')
  t.equal(spacetime('2024-06-01', 'UTC').week(1).format('iso-short'), '2024-01-01', '2024 week 1 starts jan 1')
  t.equal(spacetime('2025-06-01', 'UTC').week(1).format('iso-short'), '2024-12-30', '2025 week 1 starts dec 30')
  // round-trip from a mid-year date
  const s = spacetime('2024-06-10', 'UTC') // a monday
  t.equal(s.week(s.week()).format('iso-short'), '2024-06-10', 'week(week()) is stable on a monday')
  t.end()
})

test('week format tokens', (t) => {
  const s = spacetime('2021-01-04', 'UTC')
  t.equal(s.format('iso-week'), '1', 'iso-week is not padded')
  t.equal(s.format('{iso-week}'), '1', 'iso-week in a template')
  t.equal(s.format('iso-week-pad'), '01', 'iso-week-pad')
  t.equal(s.format('{iso-year}-W{iso-week-pad}'), '2021-W01', 'template')
  t.equal(s.unixFmt('W'), '1', 'unix W')
  t.equal(s.unixFmt('WW'), '01', 'unix WW')
  t.equal(s.unixFmt('w'), '2', 'unix w is the us week')
  t.equal(s.unixFmt('ww'), '02', 'unix ww is the padded us week')
  const late = spacetime('2020-12-31', 'UTC')
  t.equal(late.format('iso-week'), '53', 'week 53')
  t.equal(late.unixFmt('WW'), '53', 'unix WW 53')
  t.equal(spacetime('2021-01-01', 'UTC').format('iso-week'), '53', 'jan 1 2021 is week 53')
  t.end()
})

test('week(week()) stays in its iso week', (t) => {
  // early january days that belong to the previous iso year
  const cases: [string, string][] = [
    ['2021-01-01', '2020-12-28'], // fri, week 53
    ['2021-01-03', '2020-12-28'], // sun, week 53
    ['2022-01-01', '2021-12-27'], // sat, week 52
    ['2023-01-01', '2022-12-26'], // sun, week 52
    ['2016-01-02', '2015-12-28'], // sat, week 53
    ['2010-01-03', '2009-12-28'], // sun, week 53
    ['2020-12-31', '2020-12-28'], // thu, week 53
    ['2024-12-31', '2024-12-31'] // tue, week 1 of 2025 - setter leaves it be
  ]
  cases.forEach(([date, monday]) => {
    const s = spacetime(date, 'UTC')
    const r = s.week(s.week())
    t.equal(r.week(), s.week(), `${date} keeps week ${s.week()}`)
    t.equal(r.format('iso-short'), monday, `${date} lands on ${monday}`)
    const days = Math.round((s.epoch - r.epoch) / 864e5)
    t.ok(days >= 0 && days <= 6, `${date} stays within the week`)
  })
  // every day of a few awkward years lands on the monday of its own week
  const years = [2015, 2016, 2021, 2022, 2023, 2027, 2028]
  years.forEach((year) => {
    let s = spacetime(`${year}-01-01`, 'UTC')
    let ok = true
    while (s.year() === year) {
      const r = s.week(s.week())
      const days = Math.round((s.epoch - r.epoch) / 864e5)
      if (r.week() !== s.week() || r.day() !== 1 || days < 0 || days > 6) {
        ok = false
        t.fail(`${s.format('iso-short')} → ${r.format('iso-short')}`)
      }
      s = s.add(1, 'day')
    }
    t.ok(ok, `${year} round-trips every day`)
  })
  // other weeks are still counted within the calendar year
  t.equal(spacetime('2021-01-01', 'UTC').week(1).format('iso-short'), '2021-01-04', 'jan 1 2021 week(1) stays in 2021')
  t.equal(spacetime('2021-01-01', 'UTC').week(10).format('iso-short'), '2021-03-08', 'jan 1 2021 week(10) stays in 2021')
  t.equal(spacetime('2021-01-01', 'UTC').week(52).format('iso-short'), '2020-12-21', 'jan 1 2021 week(52) is the previous year')
  t.end()
})
