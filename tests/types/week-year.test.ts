import { default as test } from 'tape'
import { spacetime } from './spacetime-static.js'

test('weekYear getter types', (t: test.Test) => {
  const obj = spacetime('2021-01-01', 'UTC')
  const year: number = obj.weekYear()
  t.equal(year, 2020, '.weekYear() returns a number')
  const us: number = obj.usWeekYear()
  t.equal(us, 2021, '.usWeekYear() returns a number')
  const str: string = obj.format('iso-week-date')
  t.equal(str, '2020-W53-5', "format('iso-week-date') is a string")
  t.equal(obj.format('week-year'), '2020', "format('week-year') alias")
  t.equal(typeof obj.weekYear(2022).epoch, 'number', '.weekYear(value) returns a Spacetime')
  t.equal(typeof obj.usWeekYear(2022).epoch, 'number', '.usWeekYear(value) returns a Spacetime')
  t.end()
})
