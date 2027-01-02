import test from 'tape'
import spacetime from '../_lib/index.ts'

test('date keeps the asked day when direction leaves a shorter month', (t) => {
  const s = spacetime('2027-04-10T10:30:15.250', 'UTC')
  t.equal(s.date(31, false).iso(), '2027-03-31T10:30:15.250Z', 'backward from april to march')
  t.equal(s.date(31).iso(), '2027-04-30T10:30:15.250Z', 'undirected setter stays in this month')
  const feb = spacetime('2027-02-10T10:30:15.250', 'UTC')
  t.equal(feb.date(29, false).iso(), '2027-01-29T10:30:15.250Z', 'backward from february')
  t.equal(feb.date(30, false).iso(), '2027-01-30T10:30:15.250Z', 'backward from february, on the 30th')
  t.equal(feb.date(30, true).iso(), '2027-02-28T10:30:15.250Z', 'the end of february is already ahead')
  t.end()
})

test('date direction still clamps, and crosses the year', (t) => {
  t.equal(spacetime('2027-03-01', 'UTC').date(31, false).format('iso-short'), '2027-02-28', 'there is no 31st of february')
  t.equal(spacetime('2027-01-30', 'UTC').date(29, true).format('iso-short'), '2027-02-28', 'or 29th, going forward')
  t.equal(spacetime('2027-01-10', 'UTC').date(31, false).format('iso-short'), '2026-12-31', 'back a year')
  t.equal(spacetime('2027-12-31', 'UTC').date(5, true).format('iso-short'), '2028-01-05', 'ahead a year')
  t.equal(spacetime('2027-04-30', 'UTC').date(31, false).format('iso-short'), '2027-04-30', 'already there')
  t.end()
})

test('month keeps the date when direction crosses a leap year', (t) => {
  const s = spacetime('2027-03-30T10:30:15.250', 'UTC')
  t.equal(s.month('february', true).iso(), '2028-02-29T10:30:15.250Z', 'forward into a leap year')
  t.equal(s.month('february').iso(), '2027-02-28T10:30:15.250Z', 'undirected setter stays in this year')
  t.equal(spacetime('2029-01-31', 'UTC').month('february', false).format('iso-short'), '2028-02-29', 'backward into a leap year')
  t.equal(spacetime('2028-03-31', 'UTC').month('february', true).format('iso-short'), '2029-02-28', 'forward out of a leap year')
  t.end()
})
