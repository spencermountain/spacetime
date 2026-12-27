import test from 'tape'
import spacetime from '../_lib/index.ts'

test('season setter ignores case and surrounding whitespace', (t) => {
  const north = spacetime('2026-07-15T09:30:45.123', 'America/Toronto')
  const south = spacetime('2026-07-15T09:30:45.123', 'Australia/Melbourne')
  const seasons = ['spring', 'summer', 'fall', 'autumn', 'winter']
  seasons.forEach((season) => {
    const variants = [season.toUpperCase(), season[0].toUpperCase() + season.slice(1), ` ${season} `]
    variants.forEach((input) => {
      t.equal(north.season(input).iso(), north.season(season).iso(), `northern '${input}'`)
      t.equal(south.season(input).iso(), south.season(season).iso(), `southern '${input}'`)
    })
  })
  t.equal(north.season('Winter').format('iso-short'), '2026-12-01', 'northern winter')
  t.equal(south.season('Winter').format('iso-short'), '2026-06-01', 'southern winter')
  t.equal(north.season('Spring', true).format('iso-short'), '2027-03-01', 'forward direction is preserved')
  t.equal(north.season('Winter', false).format('iso-short'), '2025-12-01', 'backward direction is preserved')
  t.equal(north.season('nope').iso(), north.iso(), 'unknown season is still ignored')
  t.end()
})
