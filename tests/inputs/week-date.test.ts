import test from 'tape'
import spacetime from '../_lib/index.ts'

test('iso week-date parsing', (t) => {
  const table: [string, string][] = [
    ['2017-W14-1', '2017-04-03'],
    ['2017-W14-7', '2017-04-09'],
    ['2017W141', '2017-04-03'],
    ['2017-W14', '2017-04-03'], // monday by default
    ['2017W14', '2017-04-03'],
    ['2020-W53-5', '2021-01-01'], // week 53 spills into january
    ['2020-W53-7', '2021-01-03'],
    ['2021-W01-1', '2021-01-04'],
    ['2025-W01-2', '2024-12-31'], // week 1 starts in december
    ['2020-W01-1', '2019-12-30'],
    ['2015-W53-4', '2015-12-31'],
    ['2016-W52-7', '2017-01-01'],
    ['2017-w14-1', '2017-04-03'] // lowercase w
  ]
  table.forEach(([input, expected]) => {
    const s = spacetime(input, 'UTC')
    t.equal(s.format('iso-short'), expected, input)
    t.equal(s.format('time-24'), '0:00', `${input} is start of day`)
  })
  t.end()
})

test('iso week-date round-trips with iso-week-date format', (t) => {
  let s = spacetime('2015-01-01', 'UTC')
  const end = spacetime('2030-12-31', 'UTC')
  let bad = 0
  while (s.isBefore(end)) {
    const str = s.format('iso-week-date')
    if (spacetime(str, 'UTC').format('iso-short') !== s.format('iso-short')) {
      bad += 1
    }
    s = s.add(1, 'day')
  }
  t.equal(bad, 0, 'every day 2015-2030 round-trips')
  t.end()
})

test('iso week-date with a time', (t) => {
  const same = (a: string, b: string, msg: string) => t.equal(spacetime(a, 'UTC').epoch, spacetime(b, 'UTC').epoch, msg)
  same('2017-W14-1T10:30:00', '2017-04-03T10:30:00', 'time')
  same('2017-W14-1 10:30', '2017-04-03T10:30:00', 'space-separated time')
  same('2017-W14-1T10:30:00Z', '2017-04-03T10:30:00Z', 'z offset')
  same('2017-W14-1T10:30:00+02:00', '2017-04-03T10:30:00+02:00', 'numeric offset')
  t.equal(spacetime('2017-W14-1T10:30:00Z', 'America/New_York').format('{iso-short} {time-24}'), '2017-04-03 6:30', 'z offset shown in new york')
  t.end()
})

test('invalid iso week-dates', (t) => {
  const bad = ['2021-W53-1', '2017-W54-1', '2017-W00-1', '2017-W14-8', '2017-W14-0', '2017-W1-1']
  bad.forEach((input) => {
    t.equal(spacetime(input, 'UTC').isValid(), false, `${input} is invalid`)
  })
  t.equal(spacetime('2020-W53-1', 'UTC').isValid(), true, '2020 has 53 weeks')
  t.equal(spacetime('2015-W53-1', 'UTC').isValid(), true, '2015 has 53 weeks')
  t.equal(spacetime('2024-W53-1', 'UTC').isValid(), false, '2024 has 52 weeks')
  t.end()
})
