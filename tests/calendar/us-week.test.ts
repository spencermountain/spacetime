import test from 'tape'
import spacetime from '../_lib/index.ts'

// [date, us week] - sunday-start weeks, week 1 holds jan 1st
const table: [string, number][] = [
  // 2021 starts on a friday
  ['2021-01-01', 1],
  ['2021-01-02', 1],
  ['2021-01-03', 2],
  ['2021-01-04', 2],
  ['2021-12-25', 52],
  ['2021-12-26', 1], // sunday, starts the week holding jan 1 2022
  // 2023 starts on a sunday, so week 1 is a full week
  ['2023-01-01', 1],
  ['2023-01-07', 1],
  ['2023-01-08', 2],
  ['2023-12-30', 52],
  ['2023-12-31', 1], // sunday, jan 1 2024 is a monday
  // 2024 starts on a monday
  ['2024-01-01', 1],
  ['2024-01-06', 1],
  ['2024-01-07', 2],
  ['2024-12-28', 52],
  ['2024-12-29', 1],
  ['2024-12-31', 1],
  // 2028 is a leap year starting on saturday - its last sunday already belongs to 2029
  ['2028-01-01', 1],
  ['2028-01-02', 2],
  ['2028-12-30', 53],
  ['2028-12-31', 1],
  // misc
  ['2016-01-01', 1],
  ['2016-01-03', 2],
  ['2016-12-31', 53],
  ['2022-01-01', 1],
  ['2022-01-02', 2],
  ['2017-01-01', 1],
  ['2017-04-03', 14],
  ['2025-12-27', 52],
  ['2025-12-28', 1],
  ['2025-12-31', 1],
  ['2022-12-31', 53], // saturday, jan 1 2023 is a sunday, so no straddling week
  ['2020-12-26', 52],
  ['2020-12-27', 1]
]

test('usWeek boundaries', (t) => {
  table.forEach(([date, week]) => {
    t.equal(spacetime(date, 'UTC').usWeek(), week, date)
  })
  t.end()
})

test('usWeek differs from week where expected', (t) => {
  // jan 1 2021 is iso week 53 of 2020, but us week 1 of 2021
  const s = spacetime('2021-01-01', 'UTC')
  t.equal(s.week(), 53, 'iso week')
  t.equal(s.usWeek(), 1, 'us week')
  // a sunday has moved on in the us scheme, but not in iso
  const sun = spacetime('2024-06-16', 'UTC')
  t.equal(sun.week(), 24, 'iso week on a sunday')
  t.equal(sun.usWeek(), 25, 'us week on a sunday')
  t.end()
})

test('usWeek uses the local calendar date and ignores weekStart', (t) => {
  const s = spacetime('2021-01-02T23:30:00', 'Europe/London') // saturday night
  t.equal(s.usWeek(), 1, 'saturday in london is week 1')
  t.equal(s.goto('Asia/Tokyo').usWeek(), 2, 'same instant is sunday, week 2, in tokyo')
  t.equal(spacetime('2021-01-03', 'UTC', { weekStart: 1 }).usWeek(), 2, 'monday-start weekStart ignored')
  t.equal(spacetime('2024-03-31 11:30pm', 'Europe/London').usWeek(), 14, 'dst sunday')
  t.equal(spacetime('2024-11-03 1:30am', 'America/New_York').usWeek(), 45, 'dst sunday, us')
  t.end()
})

test('usWeek setter lands on the sunday of that week', (t) => {
  t.equal(spacetime('2021-06-01', 'UTC').usWeek(1).format('iso-short'), '2020-12-27', '2021 week 1 starts dec 27')
  t.equal(spacetime('2021-06-01', 'UTC').usWeek(2).format('iso-short'), '2021-01-03', '2021 week 2 starts jan 3')
  t.equal(spacetime('2023-06-01', 'UTC').usWeek(1).format('iso-short'), '2023-01-01', '2023 week 1 starts jan 1')
  t.equal(spacetime('2024-06-01', 'UTC').usWeek(1).format('iso-short'), '2023-12-31', '2024 week 1 starts dec 31')
  t.equal(spacetime('2028-06-01', 'UTC').usWeek(53).format('iso-short'), '2028-12-24', '2028 week 53 starts dec 24')
  t.equal(spacetime('2020-12-27', 'UTC').usWeek(1).format('iso-short'), '2020-12-27', 'late december week 1 stays put')
  t.equal(spacetime('2020-12-30', 'UTC').usWeek(1).format('iso-short'), '2020-12-27', 'late december week 1 goes back to its sunday')
  t.equal(spacetime('2020-12-30', 'UTC').usWeek(10).format('iso-short'), '2020-03-01', 'other weeks still count within the calendar year')
  t.equal(spacetime('2024-06-12 3:45pm', 'UTC').usWeek(10).format('{iso-short} {time-24}'), '2024-03-03 0:00', 'lands at midnight')
  // direction
  const s = spacetime('2024-06-12', 'UTC') // us week 24
  t.equal(s.usWeek(10, true).year(), 2025, 'forward goes to next year')
  t.equal(s.usWeek(30, false).year(), 2023, 'backward goes to last year')
  t.end()
})

test('usWeek(usWeek()) stays in its week', (t) => {
  const years = [2016, 2021, 2022, 2023, 2024, 2028]
  years.forEach((year) => {
    let s = spacetime(`${year}-01-01`, 'UTC')
    let ok = true
    while (s.year() === year) {
      const r = s.usWeek(s.usWeek())
      const days = Math.round((s.epoch - r.epoch) / 864e5)
      if (r.day() !== 0 || days < 0 || days > 6 || r.usWeek() !== s.usWeek()) {
        ok = false
        t.fail(`${s.format('iso-short')} → ${r.format('iso-short')}`)
      }
      s = s.add(1, 'day')
    }
    t.ok(ok, `${year} round-trips every day`)
  })
  t.end()
})

test('usWeek format tokens', (t) => {
  const s = spacetime('2021-01-01', 'UTC')
  t.equal(s.format('us-week'), '1', 'us-week')
  t.equal(s.format('{us-week-pad}'), '01', 'us-week-pad')
  t.equal(s.format('iso-week'), '53', 'iso-week is unchanged')
  t.equal(s.unixFmt('w'), '1', 'unix w is the us week')
  t.equal(s.unixFmt('ww'), '01', 'unix ww')
  t.equal(s.unixFmt('W'), '53', 'unix W is the iso week')
  t.equal(spacetime('2028-12-30', 'UTC').format('us-week'), '53', 'week 53')
  t.end()
})

test('unixFmt w and us-week agree with usWeek() in late december', (t) => {
  // dec 27-31 2020 share a sunday-start week with jan 1 2021, so like moment they are week 1
  const cases: [string, string][] = [
    ['2020-12-26', '52'], // saturday, last day of the previous week
    ['2020-12-27', '1'], // sunday that starts the straddling week
    ['2020-12-31', '1'],
    ['2021-01-01', '1'],
    ['2023-12-30', '52'], // saturday, 2023 began on a sunday
    ['2023-12-31', '1'], // sunday, jan 1 2024 is a monday
    ['2022-12-31', '53'], // saturday, jan 1 2023 is a sunday so no straddle
    ['2028-12-31', '1'], // sunday, starts the week holding jan 1 2029
    ['2024-12-31', '1'] // tuesday, jan 1 2025 is a wednesday
  ]
  cases.forEach(([date, w]) => {
    const s = spacetime(date, 'UTC')
    t.equal(s.unixFmt('w'), w, `${date} unix w`)
    t.equal(s.unixFmt('ww'), w.padStart(2, '0'), `${date} unix ww`)
    t.equal(s.format('us-week'), w, `${date} us-week`)
    t.equal(String(s.usWeek()), w, `${date} usWeek()`)
  })
  t.end()
})
