/* eslint-disable no-console -- Intercept warnings to assert their contents. */
import test from 'tape'
import spacetime from '../_lib/index.ts'

const s = spacetime('April 3 2017 5:01pm', 'America/Toronto').second(9).millisecond(7) // monday

test('week tokens follow week()', (t) => {
  t.equal(s.format('week'), '14', 'week')
  t.equal(s.format('{week}'), '14', 'week in a template')
  t.equal(s.format('week-pad'), '14', 'week-pad')
  const jan = spacetime('2021-01-04', 'UTC')
  t.equal(jan.format('week'), '1', 'week is not padded')
  t.equal(jan.format('week-pad'), '01', 'week-pad is padded')
  t.equal(spacetime('2021-01-01', 'UTC').format('week'), '53', 'week is iso, like week()')
  t.end()
})

test('time-24-pad and friends', (t) => {
  const mid = spacetime('Jan 1 2020 00:05', 'UTC')
  t.equal(mid.format('time-24'), '0:05', 'time-24 is unchanged')
  t.equal(mid.format('time-24-pad'), '00:05', 'time-24-pad pads the hour')
  t.equal(s.format('time-24-pad'), '17:01', 'time-24-pad in the afternoon')
  t.equal(s.format('millisecond-pad'), '007', 'millisecond-pad is three digits')
  t.equal(s.format('millisecond'), '7', 'millisecond is not padded')
  t.equal(s.format('AMPM'), 'PM', 'AMPM is upper-case')
  t.equal(s.format('{AMPM}'), 'PM', 'AMPM in a template')
  t.equal(s.format('ampm'), 'pm', 'ampm is lower-case')
  t.equal(s.format('iso-month'), '04', 'iso-month is one-based and padded')
  t.equal(s.format('iso-year'), '2017', 'iso-year')
  t.end()
})

test('unknown format tokens warn only when asked', (t) => {
  const warn = console.warn
  const warnings: string[] = []
  console.warn = (message: string) => warnings.push(message)
  try {
    const quiet = spacetime('April 3 2017 5:01pm', 'UTC')
    t.equal(quiet.format('foobar'), '2017-04-03', 'unknown bare token still falls back to iso-short')
    t.equal(quiet.format('{foobar}'), '', 'unknown template token is still empty')
    t.equal(warnings.length, 0, 'silent by default')

    const loud = spacetime('April 3 2017 5:01pm', 'UTC', { silent: false })
    t.equal(loud.format('foobar'), '2017-04-03', 'bare fallback with warnings on')
    t.equal(warnings.length, 1, 'bare unknown token warns')
    t.ok(warnings[0].includes('foobar'), 'warning names the token')

    t.equal(loud.format('{foobar}'), '', 'template unknown with warnings on')
    t.equal(warnings.length, 2, 'template unknown token warns')

    t.equal(loud.format('foo{time}bar'), 'foo5:01pmbar', 'literal text around a known token')
    t.equal(loud.format('{time} on {day}'), '5:01pm on Monday', 'several known tokens')
    t.equal(loud.format('iso-short'), '2017-04-03', 'known bare token')
    t.equal(loud.format(), '2017-04-03', 'no argument')
    t.equal(warnings.length, 2, 'known tokens and literal text do not warn')

    t.equal(loud.format('{time} {nope}'), '5:01pm ', 'mixed known and unknown')
    t.equal(warnings.length, 3, 'only the unknown token warns')
    t.ok(warnings[2].includes('nope'), 'warning names the unknown template token')
  } finally {
    console.warn = warn
  }
  t.end()
})

test('unixFmt width letters', (t) => {
  t.equal(s.unixFmt('Q QQ QQQ QQQQ'), '2 2 Q2 2nd quarter', 'quarter widths')
  t.equal(s.unixFmt('q qq qqq qqqq'), '2 2 Q2 2nd quarter', 'q aliases')
  t.equal(spacetime('Jan 5 2020', 'UTC').unixFmt('QQQQ'), '1st quarter', 'first quarter')
  t.equal(s.unixFmt('MMM MMMM MMMMM'), 'Apr April A', 'month widths')
  t.equal(s.unixFmt('LLL LLLL LLLLL'), 'Apr April A', 'L aliases')
  t.equal(s.unixFmt('EEE EEEE EEEEE EEEEEE'), 'Mon Monday M Mo', 'weekday widths')
  t.equal(s.unixFmt('eee eeee eeeee eeeeee'), 'Mon Monday M Mo', 'e widths')
  t.equal(s.unixFmt('ccc cccc ccccc cccccc'), 'Mon Monday M Mo', 'c aliases')
  t.equal(s.unixFmt('e ee c cc'), '1 1 1 1', 'numeric weekday is unchanged')
  t.end()
})

test('unixFmt epoch and offset letters', (t) => {
  t.equal(s.unixFmt('X'), String(Math.floor(s.epoch / 1000)), 'X is the epoch in seconds, like moment')
  t.equal(s.unixFmt('x'), String(s.epoch), 'x is the epoch in milliseconds, like moment')
  t.equal(s.unixFmt('X'), '1491253269', 'X literal')
  t.equal(s.unixFmt('x'), '1491253269007', 'x literal')
  t.equal(s.goto('Asia/Tokyo').unixFmt('X x'), s.unixFmt('X x'), 'epochs ignore the timezone')
  t.equal(s.unixFmt('XX XXX'), '-0400 -04:00', 'XX and XXX are iso offsets')
  t.equal(s.unixFmt('xx xxx'), '-0400 -04:00', 'xx and xxx are iso offsets')
  t.equal(s.unixFmt('O OOOO'), 'GMT-4 GMT-04:00', 'O widths')
  const utc = spacetime('April 3 2017', 'UTC')
  t.equal(utc.unixFmt('XX XXX'), 'Z Z', 'XX and XXX are Z for utc')
  t.equal(utc.unixFmt('xx xxx'), '+0000 +00:00', 'xx and xxx are never Z')
  t.equal(utc.unixFmt('X'), String(utc.epoch / 1000), 'X in utc')
  t.equal(utc.unixFmt('O OOOO'), 'GMT GMT', 'O is GMT for utc')
  const india = spacetime('April 3 2017', 'Asia/Kolkata')
  t.equal(india.unixFmt('XX XXX'), '+0530 +05:30', 'offsets keep minutes when present')
  t.equal(india.unixFmt('O OOOO'), 'GMT+5:30 GMT+05:30', 'O keeps minutes when present')
  t.equal(s.unixFmt('Z ZZZZ'), '-0400 -04:00', 'existing Z letters are unchanged')
  t.equal(s.unixFmt("yyyy-MM-dd'T'HH:mm:ssXXX"), '2017-04-03T17:01:09-04:00', 'typical iso pattern')
  t.end()
})
