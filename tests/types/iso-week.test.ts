import { default as test } from 'tape'
import { spacetime } from './spacetime-static.js'

test('isoWeek getter types', (t: test.Test) => {
  const obj = spacetime('2021-01-04', 'UTC')
  const week: number = obj.isoWeek()
  t.equal(week, 1, '.isoWeek() returns a number')
  const padded: string = obj.format('iso-week-pad')
  t.equal(padded, '01', "format('iso-week-pad') is a string")
  t.equal(obj.format('iso-week'), '1', "format('iso-week')")
  t.end()
})
