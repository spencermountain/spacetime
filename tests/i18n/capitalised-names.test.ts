import test from 'tape'
import spacetime from '../_lib/index.ts'
import defaults from '../_lib/i18n-defaults.ts'

// german nouns have a capital, and this is also how Intl.DateTimeFormat gives them
const german = {
  days: {
    short: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'],
    long: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag']
  },
  months: {
    short: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
    long: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
  }
}

test('i18n names with capitals can be used as input', t => {
  t.teardown(() => spacetime.now().i18n(defaults))
  const s = spacetime('2026-12-24', 'UTC') // a thursday
  s.i18n(german)
  for (const input of ['Montag', 'montag', 'Mo']) {
    t.equal(s.day(input).format('iso-short'), '2026-12-21', `day('${input}')`)
  }
  t.equal(s.day('Di').format('iso-short'), '2026-12-22', "day('Di')")
  for (const input of ['Oktober', 'oktober', 'Okt']) {
    t.equal(s.month(input).format('iso-short'), '2026-10-24', `month('${input}')`)
  }
  t.equal(s.month('März').format('iso-short'), '2026-03-24', "month('März')")
  for (const input of ['24 Oktober 2026', 'Oktober 24, 2026', '24-Okt-2026']) {
    t.equal(spacetime(input, 'UTC').format('iso-short'), '2026-10-24', input)
  }
  t.equal(s.clone().weekStart('Mittwoch').startOf('week').format('iso-short'), '2026-12-23', "weekStart('Mittwoch')")
  t.end()
})

test('i18n names with capitals are printed as given', t => {
  t.teardown(() => spacetime.now().i18n(defaults))
  const s = spacetime('2026-12-24', 'UTC')
  s.i18n(german)
  t.equal(s.dayName(), 'Donnerstag', 'dayName')
  t.equal(s.monthName(), 'Dezember', 'monthName')
  t.equal(s.format('{day} {day-short} {month} {month-short}'), 'Donnerstag Do Dezember Dez', 'format')
  t.end()
})
