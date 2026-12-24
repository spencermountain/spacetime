import test from 'tape'
import spacetime from '../_lib/index.ts'

test('english dates, as Intl.DateTimeFormat writes them', (t) => {
  for (const [input, want] of [
    // dateStyle 'long' and 'full', with a time
    ['September 14, 2021 at 3:09 PM', '2021-09-14T15:09:00.000-04:00'],
    ['Tuesday, September 14, 2021 at 3:09:48 PM', '2021-09-14T15:09:48.000-04:00'],
    ['14 September 2021 at 15:09', '2021-09-14T15:09:00.000-04:00'],
    ['Tuesday 14 September 2021 at 15:09:48', '2021-09-14T15:09:48.000-04:00'],
    ['14 September 2021 at 3:09 pm', '2021-09-14T15:09:00.000-04:00'],
    // en-CA
    ['2021-09-14, 3:09:48 p.m.', '2021-09-14T15:09:48.000-04:00'],
    ['Sep 14, 2021, 3:09 a.m.', '2021-09-14T03:09:00.000-04:00'],
    ['Tuesday, September 14, 2021 at 12:09 a.m.', '2021-09-14T00:09:00.000-04:00'],
    // a narrow no-break space before 'PM'
    ['9/14/2021, 3:09:48\u202fPM', '2021-09-14T15:09:48.000-04:00'],
    ['September 14, 2021 at 3:09\u202fPM', '2021-09-14T15:09:00.000-04:00']
  ]) {
    t.equal(spacetime(input, 'America/New_York').iso(), want, input)
  }
  t.end()
})

test('abbreviations with a dot', (t) => {
  for (const [input, want] of [
    ['Sept. 14, 2021', '2021-09-14T00:00:00.000Z'],
    ['Tue. Sept. 14, 2021 at 3 p.m.', '2021-09-14T15:00:00.000Z'],
    ['14 Sept. 2021 3:09pm', '2021-09-14T15:09:00.000Z'],
    // here the dots are separators
    ['14.sept.2021', '2021-09-14T00:00:00.000Z'],
    ['14.09.2021', '2021-09-14T00:00:00.000Z']
  ]) {
    t.equal(spacetime(input, 'UTC').iso(), want, input)
  }
  t.equal(spacetime('200 a.d.', 'UTC').year(), 200, 'an era with dots')
  t.end()
})

test("'at' needs a time after it", (t) => {
  for (const input of ['September 14, 2021 at', 'September 14, 2021 at noon', 'September at 14 2021', 'at 3:09 PM']) {
    t.equal(spacetime(input, 'UTC').isValid(), false, input)
  }
  t.end()
})
