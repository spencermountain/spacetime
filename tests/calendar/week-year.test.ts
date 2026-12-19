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

test('weekYear setter', (t) => {
  const s = spacetime('2017-04-03 15:45:30', 'UTC') // monday, 2017-W14-1
  t.equal(s.weekYear(2020).format('{iso-week-date} {time-24}'), '2020-W14-1 15:45', 'same week and weekday, time kept')
  t.equal(s.weekYear(2020).format('iso-short'), '2020-03-30', 'monday of week 14, 2020')
  t.equal(s.weekYear(2021).format('iso-short'), '2021-04-05', 'monday of week 14, 2021')
  t.equal(s.weekYear(2017).epoch, s.epoch, 'same year is a no-op')
  const jan1 = spacetime('2021-01-01', 'UTC') // friday, 2020-W53-5
  t.equal(jan1.weekYear(2026).format('iso-week-date'), '2026-W53-5', '2026 has 53 weeks')
  t.equal(jan1.weekYear(2026).format('iso-short'), '2027-01-01', 'lands in the next calendar year')
  t.equal(jan1.weekYear(2021).format('iso-week-date'), '2021-W52-5', 'week 53 clamps to 52 in a short year')
  t.equal(jan1.weekYear(2021).format('iso-short'), '2021-12-31', 'friday of the last week of 2021')
  const dec = spacetime('2024-12-31', 'UTC') // tuesday, 2025-W01-2
  t.equal(dec.weekYear(2024).format('iso-short'), '2024-01-02', 'back into week 1 of 2024')
  t.equal(dec.weekYear(2024).weekYear(), 2024, 'getter agrees')
  t.end()
})

test('usWeekYear setter', (t) => {
  const s = spacetime('2017-04-03 15:45:30', 'UTC') // monday, us week 14
  t.equal(s.usWeekYear(2020).format('{iso-short} {time-24}'), '2020-03-30 15:45', 'same week and weekday, time kept')
  t.equal(s.usWeekYear(2020).usWeek(), 14, 'us week kept')
  t.equal(s.usWeekYear(2020).day(), 1, 'weekday kept')
  const dec = spacetime('2028-12-31', 'UTC') // sunday, us week 1 of 2029
  t.equal(dec.usWeekYear(2030).format('iso-short'), '2029-12-30', 'sunday of us week 1, 2030')
  t.equal(dec.usWeekYear(2030).usWeekYear(), 2030, 'getter agrees')
  const w53 = spacetime('2028-12-30', 'UTC') // saturday, us week 53 of 2028
  t.equal(w53.usWeekYear(2029).format('iso-short'), '2029-12-29', 'week 53 clamps to the last week of a short year')
  t.equal(w53.usWeekYear(2029).usWeekYear(), 2029, 'stays in 2029')
  t.end()
})

test('week-year setters round-trip', (t) => {
  let s = spacetime('1950-01-02 09:30', 'UTC')
  const end = spacetime('2070-12-31', 'UTC')
  let bad = 0
  while (s.isBefore(end)) {
    if (s.weekYear(s.weekYear()).epoch !== s.epoch || s.usWeekYear(s.usWeekYear()).epoch !== s.epoch) {
      bad += 1
    }
    // moving a year away and back lands on the same day, unless week 53 was clamped
    const next = s.weekYear(s.weekYear() + 1)
    if (next.week() !== s.week() && s.week() !== 53) {
      bad += 1
    }
    if (next.weekYear() !== s.weekYear() + 1 || next.day() !== s.day()) {
      bad += 1
    }
    s = s.add(1, 'day')
  }
  t.equal(bad, 0, 'setters are stable 1950-2070')
  t.end()
})
