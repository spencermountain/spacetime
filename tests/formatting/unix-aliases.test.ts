import test from 'tape'
import spacetime from '../_lib/index.ts'

const s = spacetime('April 3 2017 5:01pm', 'America/New_York').second(9).millisecond(7) // monday

test('moment-style aliases', (t) => {
  t.equal(s.unixFmt('ddd'), 'Mon', 'ddd')
  t.equal(s.unixFmt('dddd'), 'Monday', 'dddd')
  t.equal(s.unixFmt('DDDD'), '093', 'DDDD')
  t.equal(s.unixFmt('YYYYYY'), '002017', 'YYYYYY')
  t.equal(s.unixFmt('N'), 'AD', 'N')
  t.equal(s.unixFmt('NNNN'), 'Anno Domini', 'NNNN')
  t.equal(s.unixFmt('NNNNN'), 'A', 'NNNNN')
  t.end()
})

test('narrow unicode widths', (t) => {
  t.equal(s.unixFmt('GGGGG'), 'A', 'GGGGG')
  t.equal(s.unixFmt('yyyyyy'), '002017', 'yyyyyy')
  t.equal(spacetime('-0044-03-15T12:00:00', 'UTC').unixFmt('yyyyyy GGGGG'), '-000044 B', 'negative six-digit year')
  t.equal(s.unixFmt('QQQQQ'), '2', 'QQQQQ')
  t.equal(s.unixFmt('qqqqq'), '2', 'qqqqq')
  t.equal(s.unixFmt('aaaaa'), 'p', 'aaaaa')
  t.equal(s.unixFmt('SSSSS'), '00700', 'SSSSS')
  t.equal(s.unixFmt('SSSSSSSSS'), '007000000', 'nine S')
  t.end()
})

test('offsets with seconds', (t) => {
  t.equal(s.unixFmt('XXXX'), '-0400', 'XXXX')
  t.equal(s.unixFmt('XXXXX'), '-04:00', 'XXXXX')
  t.equal(s.unixFmt('xxxx'), '-0400', 'xxxx')
  t.equal(s.unixFmt('xxxxx'), '-04:00', 'xxxxx')
  const utc = s.goto('UTC')
  t.equal(utc.unixFmt('XXXXX'), 'Z', 'XXXXX is Z for utc')
  t.equal(utc.unixFmt('xxxxx'), '+00:00', 'xxxxx is never Z')
  t.end()
})

test('week and weekday aliases', (t) => {
  t.equal(s.unixFmt('I'), '14', 'I is the iso week')
  t.equal(s.unixFmt('II'), '14', 'II')
  t.equal(s.unixFmt('n'), '14', 'n is the us week')
  t.equal(s.unixFmt('nn'), '14', 'nn')
  const jan = spacetime('2021-01-03', 'UTC') // sunday
  t.equal(jan.unixFmt('I'), String(jan.week()), 'I follows week()')
  t.equal(jan.unixFmt('n'), String(jan.usWeek()), 'n follows usWeek()')
  t.equal(spacetime('2021-01-04', 'UTC').unixFmt('II'), '01', 'II is padded')
  // iso weekday
  t.equal(s.unixFmt('i'), '1', 'monday is 1')
  t.equal(jan.unixFmt('i'), '7', 'sunday is 7')
  t.equal(s.unixFmt('iii'), 'Mon', 'iii')
  t.equal(s.unixFmt('iiii'), 'Monday', 'iiii')
  t.equal(s.unixFmt('iiiii'), 'M', 'iiiii')
  t.equal(s.unixFmt('iiiiii'), 'Mo', 'iiiiii')
  t.equal(s.unixFmt('ii'), '17', 'ii is the two-digit us week-year, like luxon')
  t.end()
})

test('day periods', (t) => {
  const at = (time: string) => spacetime('April 3 2017 ' + time, 'UTC')
  t.equal(at('12:00am').unixFmt('b'), 'midnight', 'b midnight')
  t.equal(at('12:00pm').unixFmt('b'), 'noon', 'b noon')
  t.equal(at('12:30pm').unixFmt('b'), 'PM', 'b is PM after noon')
  t.equal(at('3:00am').unixFmt('bbbb'), 'AM', 'bbbb')
  t.equal(at('12:00am').unixFmt('B'), 'midnight', 'B midnight')
  t.equal(at('2:00am').unixFmt('B'), 'at night', 'B night')
  t.equal(at('4:00am').unixFmt('B'), 'in the morning', 'B morning starts at 4')
  t.equal(at('12:00pm').unixFmt('B'), 'noon', 'B noon')
  t.equal(at('12:30pm').unixFmt('BBBB'), 'in the afternoon', 'BBBB afternoon')
  t.equal(at('5:00pm').unixFmt('B'), 'in the evening', 'B evening starts at 17')
  t.equal(at('11:59pm').unixFmt('B'), 'in the evening', 'B late evening')
  t.end()
})

test('date-fns presets', (t) => {
  t.equal(s.unixFmt('P'), '04/03/2017', 'P')
  t.equal(s.unixFmt('PP'), 'Apr 3, 2017', 'PP')
  t.equal(s.unixFmt('PPP'), 'April 3rd, 2017', 'PPP')
  t.equal(s.unixFmt('PPPP'), 'Monday, April 3rd, 2017', 'PPPP')
  t.equal(s.unixFmt('p'), '5:01 PM', 'p')
  t.equal(s.unixFmt('pp'), '5:01:09 PM', 'pp')
  t.equal(s.unixFmt('ppp'), '5:01:09 PM GMT-4', 'ppp')
  t.equal(s.unixFmt('pppp'), '5:01:09 PM GMT-04:00', 'pppp')
  t.equal(s.unixFmt('Pp'), '04/03/2017, 5:01 PM', 'Pp')
  t.equal(s.unixFmt('PPpp'), 'Apr 3, 2017, 5:01:09 PM', 'PPpp')
  t.equal(s.unixFmt('PPPppp'), 'April 3rd, 2017 at 5:01:09 PM GMT-4', 'PPPppp')
  t.equal(s.unixFmt('PPPPpppp'), 'Monday, April 3rd, 2017 at 5:01:09 PM GMT-04:00', 'PPPPpppp')
  t.equal(s.unixFmt('PPp'), 'Apr 3, 2017, 5:01 PM', 'mixed widths')
  t.equal(s.unixFmt("PP 'at' p"), 'Apr 3, 2017 at 5:01 PM', 'separate P and p')
  t.equal(spacetime('April 22 2017', 'UTC').unixFmt('PPP'), 'April 22nd, 2017', 'ordinal date')
  t.end()
})

test('luxon presets', (t) => {
  t.equal(s.unixFmt('f'), '4/3/2017, 5:01 PM', 'f')
  t.equal(s.unixFmt('ff'), 'Apr 3, 2017, 5:01 PM', 'ff')
  t.equal(s.unixFmt('fff'), 'April 3, 2017 at 5:01 PM EDT', 'fff')
  t.equal(s.unixFmt('ffff'), 'Monday, April 3, 2017 at 5:01 PM EDT', 'ffff')
  t.equal(s.unixFmt('F'), '4/3/2017, 5:01:09 PM', 'F')
  t.equal(s.unixFmt('FF'), 'Apr 3, 2017, 5:01:09 PM', 'FF')
  t.equal(s.unixFmt('FFF'), 'April 3, 2017 at 5:01:09 PM EDT', 'FFF')
  t.equal(s.unixFmt('FFFF'), 'Monday, April 3, 2017 at 5:01:09 PM EDT', 'FFFF')
  t.equal(s.goto('UTC').unixFmt('fff'), 'April 3, 2017 at 9:01 PM UTC', 'fff in utc')
  t.end()
})

test('contested letters still print literally', (t) => {
  t.equal(s.unixFmt('t'), 't', 't')
  t.equal(s.unixFmt('T'), 'T', 'T')
  t.equal(s.unixFmt('u'), 'u', 'u')
  t.equal(s.unixFmt('o'), 'o', 'o')
  t.end()
})
