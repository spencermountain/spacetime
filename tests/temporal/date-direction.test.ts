import test from 'tape'
import spacetime from '../../src/temporal/index.ts'

const options = { skip: !globalThis.Temporal }

test('Temporal setters: date and month find the asked day again in another month', options, (t) => {
  const s = spacetime('2027-04-10T10:30:15.250', 'UTC')
  t.equal(s.date(31, false).iso(), '2027-03-31T10:30:15.250Z', 'backward from april to march')
  t.equal(s.date(31).iso(), '2027-04-30T10:30:15.250Z', 'undirected setter stays in this month')
  t.equal(spacetime('2027-01-10', 'UTC').date(31, false).format('iso-short'), '2026-12-31', 'back a year')
  t.equal(spacetime('2027-12-31', 'UTC').date(5, true).format('iso-short'), '2028-01-05', 'ahead a year')
  t.equal(spacetime('2027-03-30', 'UTC').month('february', true).format('iso-short'), '2028-02-29', 'forward into a leap year')
  t.equal(spacetime('2029-01-31', 'UTC').month('february', false).format('iso-short'), '2028-02-29', 'backward into a leap year')
  t.end()
})
