import test from 'tape'
import spacetime from '../_lib/index.ts'

test('week goes forward and backward to the start of that week', (t) => {
  const s = spacetime('2027-09-20T13:36:28', 'UTC')
  t.equal(s.week(15, true).format('iso-short'), '2028-04-10', 'forward to a monday')
  t.equal(s.week(40, false).format('iso-short'), '2026-09-28', 'backward to a monday')
  t.equal(s.week(40, true).format('iso-short'), '2027-10-04', 'already ahead')
  t.equal(s.week(15, false).format('iso-short'), '2027-04-12', 'already behind')
  t.equal(s.week(15).format('iso-short'), '2027-04-12', 'undirected setter stays in the current year')
  t.end()
})

test('usWeek goes forward and backward to the start of that week', (t) => {
  const s = spacetime('2027-09-20T13:36:28', 'UTC')
  t.equal(s.usWeek(15, true).format('iso-short'), '2028-04-02', 'forward to a sunday')
  t.equal(s.usWeek(40, false).format('iso-short'), '2026-09-27', 'backward to a sunday')
  t.equal(s.usWeek(40, true).format('iso-short'), '2027-09-26', 'already ahead')
  t.equal(s.usWeek(15, false).format('iso-short'), '2027-04-04', 'already behind')
  t.end()
})

test('directed weeks keep their number, on the right side', (t) => {
  const days = ['2024-12-31', '2025-12-29', '2026-01-02', '2027-01-03', '2027-12-28', '2028-01-01', '2028-02-29', '2028-06-15']
  const zones = ['UTC', 'America/New_York', 'Pacific/Auckland']
  days.forEach((day) => {
    zones.forEach((tz) => {
      const s = spacetime(`${day}T10:30:00`, tz)
      ;[1, 2, 13, 40, 52].forEach((n) => {
        const label = `${day} ${tz} week ${n}`
        const found = [s.week(n, true), s.week(n, false), s.usWeek(n, true), s.usWeek(n, false)]
        t.deepEqual([found[0].week(), found[0].day(), found[0].isAfter(s)], [n, 1, true], label + ' forward')
        t.deepEqual([found[1].week(), found[1].day(), found[1].isBefore(s)], [n, 1, true], label + ' backward')
        t.deepEqual([found[2].usWeek(), found[2].day(), found[2].isAfter(s)], [n, 0, true], label + ' us forward')
        t.deepEqual([found[3].usWeek(), found[3].day(), found[3].isBefore(s)], [n, 0, true], label + ' us backward')
      })
    })
  })
  t.end()
})
