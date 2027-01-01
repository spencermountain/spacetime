import test from 'tape'
import spacetime from '../_lib/index.ts'

test('unixFmt returns empty string for invalid dates', (t) => {
  for (const input of ['not a date', NaN]) {
    const s = spacetime(input, 'UTC')
    for (const fmt of ['yyyy-MM-dd', 'X', 'MMMM do, yyyy', 'QQQQ', 'PPPP']) {
      t.equal(s.unixFmt(fmt), '', `${input} ${fmt}`)
    }
  }
  t.equal(spacetime(0, 'UTC').unixFmt('yyyy-MM-dd X'), '1970-01-01 0', 'valid numeric')
  t.equal(spacetime('2024-05-03', 'UTC').unixFmt('MMMM do, yyyy'), 'May 3rd, 2024', 'valid text')
  t.end()
})
