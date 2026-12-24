import test from 'tape'
import spacetime from '../_lib/index.ts'

test('ordinal dates, written out', (t) => {
  for (const [input, want] of [
    ['14th of March 2021', '2021-03-14T00:00:00.000Z'],
    ['14th of March, 2021', '2021-03-14T00:00:00.000Z'],
    ['the 14th of March 2021', '2021-03-14T00:00:00.000Z'],
    ['Sunday, the 14th of March 2021', '2021-03-14T00:00:00.000Z'],
    ['March the 14th, 2021', '2021-03-14T00:00:00.000Z'],
    ["1st of Mar '21", '2021-03-01T00:00:00.000Z'],
    ['2nd of March 2021 3pm', '2021-03-02T15:00:00.000Z'],
    ['3rd of March 2021 15:09', '2021-03-03T15:09:00.000Z'],
    // no year
    ['14th of March', '2026-03-14T00:00:00.000Z']
  ]) {
    t.equal(spacetime(input, 'UTC', { today: { year: 2026 } }).iso(), want, input)
  }
  t.end()
})

test('ordinal dates in capitals', (t) => {
  for (const [input, want] of [
    ['MARCH 1ST, 2021', '2021-03-01T00:00:00.000Z'],
    ['MAR 2ND 2021', '2021-03-02T00:00:00.000Z'],
    ['3RD MARCH 2021', '2021-03-03T00:00:00.000Z'],
    ['SUNDAY 14TH OF MARCH 2021', '2021-03-14T00:00:00.000Z'],
    ['March 14Th 2021 3:09PM', '2021-03-14T15:09:00.000Z']
  ]) {
    t.equal(spacetime(input, 'UTC').iso(), want, input)
  }
  t.end()
})

test('every day of a month can be read back', (t) => {
  for (let date = 1; date <= 31; date += 1) {
    const s = spacetime({ year: 2021, month: 'october', date }, 'UTC')
    const str = s.format('{day} the {date-ordinal} of {month} {year}')
    t.equal(spacetime(str, 'UTC').format('iso-short'), s.format('iso-short'), str)
    t.equal(spacetime(str.toUpperCase(), 'UTC').format('iso-short'), s.format('iso-short'), str.toUpperCase())
  }
  t.end()
})

test('ordinals that are no date', (t) => {
  for (const input of ['31st of April 2021', '32nd of March 2021', '14th of 2021', '14th of', 'the 14th', '1st']) {
    t.equal(spacetime(input, 'UTC').isValid(), false, input)
  }
  // 'of' still works on its own
  t.equal(spacetime('q2 of 2021', 'UTC').format('iso-short'), '2021-04-01', 'q2 of 2021')
  t.equal(spacetime('summer of 2021', 'UTC').format('iso-short'), '2021-06-01', 'summer of 2021')
  t.end()
})
