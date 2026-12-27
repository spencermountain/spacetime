import test from 'tape'
import spacetime from '../_lib/index.ts'

test('two-digit years beside a text month', (t) => {
  for (const [input, want] of [
    // excel, oracle and rfc 850 write them like this
    ['14-Mar-21', '2021-03-14T00:00:00.000Z'],
    ['14-MAR-21', '2021-03-14T00:00:00.000Z'],
    ['14/Mar/21', '2021-03-14T00:00:00.000Z'],
    ['14 Mar 21', '2021-03-14T00:00:00.000Z'],
    ['Sunday, 14 March 21', '2021-03-14T00:00:00.000Z'],
    ['Mar-14-21', '2021-03-14T00:00:00.000Z'],
    ['March 14, 21', '2021-03-14T00:00:00.000Z'],
    ['March 14th 21', '2021-03-14T00:00:00.000Z'],
    // the day is first
    ['21-Mar-14', '2014-03-21T00:00:00.000Z'],
    // with a time
    ['14-Mar-21 15:09', '2021-03-14T15:09:00.000Z'],
    ['14-Mar-21 3:09 PM', '2021-03-14T15:09:00.000Z'],
    ['14 Mar 21 15:09:48', '2021-03-14T15:09:48.000Z'],
    ['Sun, 14 Mar 21 15:09:48 GMT', '2021-03-14T15:09:48.000Z'],
    ['March 14, 21, 3pm', '2021-03-14T15:00:00.000Z'],
    // the same century as '3/14/50' and "Mar 14 '50"
    ['14-Mar-50', '2050-03-14T00:00:00.000Z'],
    ['14-Mar-51', '1951-03-14T00:00:00.000Z'],
    ['14-Mar-00', '2000-03-14T00:00:00.000Z'],
    ['29-Feb-20', '2020-02-29T00:00:00.000Z']
  ]) {
    t.equal(spacetime(input, 'UTC').iso(), want, input)
  }
  t.end()
})

test('an hour is not a two-digit year', (t) => {
  const today = { today: { year: 2021 } }
  for (const [input, want] of [
    ['Mar 14 10pm', '2021-03-14T22:00:00.000Z'],
    ['March 14 10 pm', '2021-03-14T22:00:00.000Z'],
    ['Mar 14 10:30', '2021-03-14T10:30:00.000Z'],
    ['14 Mar 10:30', '2021-03-14T10:30:00.000Z'],
    ['Sun Mar 14 15:09:48 2021', '2021-03-14T15:09:48.000Z']
  ]) {
    t.equal(spacetime(input, 'UTC', today).iso(), want, input)
  }
  t.end()
})

test('two-digit years need a real date', (t) => {
  for (const input of ['29-Feb-21', '31-Apr-21', '14-Foo-21', '14-Mar-2', '14-Mar-021', '14-Mar-21-15', '14-Mar-21 25:00']) {
    t.equal(spacetime(input, 'UTC').isValid(), false, input)
  }
  t.end()
})
