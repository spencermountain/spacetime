import { default as test } from 'tape'
import { spacetime } from './spacetime-static.js'

test('usWeek getter/setter types', (t: test.Test) => {
  const obj = spacetime('2021-01-01', 'UTC')
  const week: number = obj.usWeek()
  t.equal(week, 1, '.usWeek() returns a number')
  t.equal(typeof obj.usWeek(2).epoch, 'number', '.usWeek(value) returns a Spacetime')
  const padded: string = obj.format('us-week-pad')
  t.equal(padded, '01', "format('us-week-pad') is a string")
  t.equal(obj.unixFmt('w'), '1', 'unixFmt w is the us week')
  t.end()
})
