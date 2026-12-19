import { default as test } from 'tape'
import { spacetime } from './spacetime-static.js'

test('iso week format token types', (t: test.Test) => {
  const obj = spacetime('2021-01-04', 'UTC')
  const week: number = obj.week()
  t.equal(week, 1, '.week() returns a number')
  const padded: string = obj.format('iso-week-pad')
  t.equal(padded, '01', "format('iso-week-pad') is a string")
  t.equal(obj.format('iso-week'), '1', "format('iso-week')")
  t.equal(spacetime('2021-01-01', 'UTC').week(), 53, 'early january belongs to the previous iso year')
  t.end()
})
