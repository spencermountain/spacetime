import test from 'tape'
import spacetime from '../_lib/index.ts'
import defaults from '../_lib/i18n-defaults.ts'

const french = {
  short: ['janv', 'févr', 'mars', 'avr', 'mai', 'juin', 'juil', 'août', 'sept', 'oct', 'nov', 'déc'],
  long: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
}
// some of these vowels are combining marks
const hindi = {
  long: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्तूबर', 'नवंबर', 'दिसंबर']
}

test('i18n month names are read with any letters, not only a-z', t => {
  t.teardown(() => spacetime.now().i18n(defaults))
  spacetime.now().i18n({ months: french })
  const inputs = [
    '5 février 2027', 'février 5, 2027', 'FÉVRIER 5 2027', '5-févr-2027', '2027-févr-05', '5 févr. 2027', '5-févr-27',
    '5 février 2027 14:30', 'février 5 2027 2:30pm', 'févr 5 14:30:00 2027', 'févr 05 2027 14:30:00 GMT+0000'
  ]
  inputs.forEach(input => {
    t.equal(spacetime(input, 'UTC').format('iso-short'), '2027-02-05', input)
  })
  t.equal(spacetime('août 2027', 'UTC').format('iso-short'), '2027-08-01', 'without a date')
  t.equal(spacetime('5 février 2027', 'UTC').format('{date} {month} {year}'), '5 Février 2027', 'reads what it prints')
  t.equal(spacetime('5 févrie 2027', 'UTC').isValid(), false, 'not a month')

  spacetime.now().i18n({ months: hindi })
  hindi.long.forEach((name, i) => {
    t.equal(spacetime(`5 ${name} 2027`, 'UTC').month(), i, name)
  })
  t.end()
})
