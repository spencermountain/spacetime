import test from 'tape'
import spacetime from '../_lib/index.ts'

test('weekYear boundaries', (t) => {
  const table: [string, number, number][] = [
    ['2021-01-01', 53, 2020], // friday
    ['2021-01-03', 53, 2020], // sunday
    ['2021-01-04', 1, 2021], // monday
    ['2024-12-30', 1, 2025], // monday
    ['2024-12-31', 1, 2025], // tuesday
    ['2024-12-29', 52, 2024], // sunday
    ['2020-12-31', 53, 2020], // thursday
    ['2016-01-01', 53, 2015], // friday
    ['2019-12-30', 1, 2020], // monday
    ['2017-04-03', 14, 2017]
  ]
  table.forEach(([date, week, year]) => {
    const s = spacetime(date, 'UTC')
    t.equal(s.week(), week, `${date} week`)
    t.equal(s.weekYear(), year, `${date} weekYear`)
  })
  t.end()
})

test('usWeekYear boundaries', (t) => {
  const table: [string, number, number][] = [
    ['2028-12-31', 1, 2029], // sunday
    ['2028-12-30', 53, 2028], // saturday
    ['2024-12-29', 1, 2025], // sunday
    ['2024-12-31', 1, 2025], // tuesday
    ['2021-01-01', 1, 2021], // friday - us week 1 is always the new year
    ['2021-01-03', 2, 2021],
    ['2017-04-03', 14, 2017]
  ]
  table.forEach(([date, week, year]) => {
    const s = spacetime(date, 'UTC')
    t.equal(s.usWeek(), week, `${date} usWeek`)
    t.equal(s.usWeekYear(), year, `${date} usWeekYear`)
  })
  t.end()
})

test('week-year is consistent across the whole year', (t) => {
  // every week-year/week pair is shared by exactly seven consecutive days
  let s = spacetime('1950-01-02', 'UTC') // a monday
  const end = spacetime('2070-12-31', 'UTC')
  let bad = 0
  let prev = `${s.weekYear()}-${s.week()}`
  let run = 0
  while (s.isBefore(end)) {
    const key = `${s.weekYear()}-${s.week()}`
    if (key === prev) {
      run += 1
    } else {
      if (run !== 7) {
        bad += 1
      }
      run = 1
      prev = key
    }
    // the week-year never drifts more than one from the calendar year, and the iso weekday matches
    if (Math.abs(s.weekYear() - s.year()) > 1 || s.format('iso-week-date') !== `${s.weekYear()}-W${String(s.week()).padStart(2, '0')}-${s.day() || 7}`) {
      bad += 1
    }
    s = s.add(1, 'day')
  }
  t.equal(bad, 0, 'no broken weeks 1950-2070')
  t.end()
})

test('week-year is the same in every timezone', (t) => {
  const zones = ['UTC', 'America/New_York', 'Asia/Tokyo', 'Pacific/Auckland', 'America/Los_Angeles']
  zones.forEach((tz) => {
    t.equal(spacetime('2021-01-01 23:30', tz).weekYear(), 2020, `${tz} jan 1`)
    t.equal(spacetime('2024-12-31 00:30', tz).weekYear(), 2025, `${tz} dec 31`)
    t.equal(spacetime('2028-12-31 12:00', tz).usWeekYear(), 2029, `${tz} us dec 31`)
  })
  t.end()
})

test('week-year formats', (t) => {
  const s = spacetime('2021-01-01', 'UTC') // friday, iso week 53 of 2020
  t.equal(s.format('iso-week-year'), '2020', 'iso-week-year')
  t.equal(s.format('week-year'), '2020', 'week-year alias')
  t.equal(s.format('us-week-year'), '2021', 'us-week-year')
  t.equal(s.format('iso-week-date'), '2020-W53-5', 'iso-week-date')
  t.equal(s.format('{week-date}'), '2020-W53-5', 'week-date alias in a template')
  t.equal(spacetime('2017-04-03', 'UTC').format('iso-week-date'), '2017-W14-1', 'monday is 1')
  t.equal(spacetime('2021-01-03', 'UTC').format('iso-week-date'), '2020-W53-7', 'sunday is 7')
  t.equal(spacetime('2024-12-31', 'UTC').format('iso-week-date'), '2025-W01-2', 'padded week')
  // unixFmt
  t.equal(s.unixFmt('R'), '2020', 'R')
  t.equal(s.unixFmt('RR'), '2020', 'RR is padded, never truncated')
  t.equal(s.unixFmt('RRRR'), '2020', 'RRRR')
  t.equal(s.unixFmt('kkkk'), '2020', 'kkkk')
  t.equal(s.unixFmt("RRRR-'W'WW-i"), '2020-W53-5', 'date-fns iso week date pattern')
  t.equal(s.unixFmt("kkkk-'W'WW-i"), '2020-W53-5', 'luxon iso week date pattern')
  t.equal(s.unixFmt('gggg'), '2021', 'gggg')
  t.equal(s.unixFmt('gg'), '21', 'gg')
  t.equal(s.unixFmt('ii'), '21', 'ii')
  const dec = spacetime('2028-12-31', 'UTC')
  t.equal(dec.unixFmt('gggg-ww'), '2029-01', 'moment week-year pattern')
  t.equal(dec.unixFmt('yyyy-RRRR-gggg'), '2028-2028-2029', 'year, iso week-year, us week-year')
  t.equal(spacetime('0044-03-15', 'UTC').unixFmt('RRRR'), '0044', 'padded small year')
  t.end()
})
