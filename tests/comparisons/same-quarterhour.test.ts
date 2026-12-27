import test from 'tape'
import spacetime from '../_lib/index.ts'

test('isSame supports the quarterHour unit', t => {
  const start = spacetime('2024-06-15T12:31:00Z', 'UTC')
  const sameQuarter = start.minute(44)
  const nextQuarter = start.minute(45)
  const units = ['quarterHour', 'quarterHours', 'quarterhour', 'quarter-hour']
  units.forEach(unit => {
    t.equal(start.isSame(sameQuarter, unit), true, unit + ' within the same quarter hour')
    t.equal(start.isSame(nextQuarter, unit), false, unit + ' in the next quarter hour')
  })
  t.equal(start.isSame(start.add(1, 'hour'), 'quarterHour'), false, 'same quarter of another hour')
  t.end()
})
