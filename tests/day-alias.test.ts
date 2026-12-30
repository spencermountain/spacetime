import test from 'tape'
import spacetime from './_lib/index.ts'

test('su weekday alias maps to sunday (0)', (t) => {
  const sunday = spacetime('2020-01-05', 'UTC')
  t.equal(sunday.day(), 0, '2020-01-05 is sunday')
  t.equal(sunday.day('su').format('iso-short'), '2020-01-05', 'day("su") stays on sunday')
  t.equal(sunday.day('su', true).format('iso-short'), '2020-01-05', 'day("su", true) stays on sunday')

  const wednesday = spacetime('2020-01-08', 'UTC')
  t.equal(wednesday.day('su').format('iso-short'), '2020-01-05', 'day("su") moves to sunday of that week')
  t.equal(wednesday.day('su').format('iso-short'), wednesday.day('sun').format('iso-short'), 'su matches sun')
  t.end()
})
