import test from 'tape'
import spacetime from '../../src/temporal/index.ts'
import mainSpacetime from '../../src/index.ts'
import defaults from '../_lib/i18n-defaults.ts'

const options = { skip: !globalThis.Temporal }

test('temporal reads i18n names with capitals', options, (t) => {
  // both entries share the language data
  const main = mainSpacetime.now()
  t.teardown(() => main.i18n(defaults))
  main.i18n({
    days: {
      short: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'],
      long: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag']
    },
    months: {
      short: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
      long: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
    }
  })
  const s = spacetime('2026-12-24', 'UTC') // a thursday
  t.equal(s.day('Montag').format('iso-short'), '2026-12-21', "day('Montag')")
  t.equal(s.day('Di').format('iso-short'), '2026-12-22', "day('Di')")
  t.equal(s.month('Oktober').format('iso-short'), '2026-10-24', "month('Oktober')")
  t.equal(s.clone().weekStart('Mittwoch').startOf('week').format('iso-short'), '2026-12-23', "weekStart('Mittwoch')")
  t.end()
})
