import test from 'tape'
import spacetime from '../_lib/index.ts'

test('get-decade', (t) => {
  let s = spacetime('Nov 2 2019', 'America/New_York')
  t.equal(s.decade(), 2010, '2010')
  s = spacetime('jan 1 2020')
  t.equal(s.decade(), 2020, '2020')

  s = spacetime('300BC', 'America/New_York')
  t.equal(s.decade(), -300, '-300th century?')

  s = spacetime('2AD')
  t.equal(s.decade(), 0, '0th decade')

  t.end()
})

test('set-decade', (t) => {
  let s = spacetime.now().year(2019)
  s.decade(1950)
  t.equal(s.year(), 2019, 'decade doesnt mutate')

  s = s.decade('1950')
  t.equal(s.year(), 1950, '1950 decade')
  s = s.decade('1950 AD')
  t.equal(s.year(), 1950, '1950 AD')
  s = s.decade('1860s')
  t.equal(s.year(), 1860, '1860s decade')
  s = s.decade(1954)
  t.equal(s.year(), 1950, 'round-down decade')
  s = s.decade('60s')
  t.equal(s.year(), 1960, '60s decade')
  s = s.decade(50)
  t.equal(s.year(), 1950, 'two-digit decade shorthand uses the 1900s')
  s = s.decade(0)
  t.equal(s.year(), 0, 'first decade starts at astronomical year zero')
  s = s.decade(-50)
  t.equal(s.year(), -50, '-50 decade')
  s = s.decade(-1950)
  t.equal(s.year(), -1950, '-1950 decade')
  s = s.decade('1950bc')
  t.equal(s.year(), -1950, '1950bc decade')
  s = s.decade(-1954)
  t.equal(s.year(), -1960, '-round down negative')

  t.end()
})

test('get-century', (t) => {
  let s = spacetime('Nov 2 2019', 'America/New_York')
  t.equal(s.century(), 21, '21st century')

  s = spacetime('1892', 'America/New_York')
  t.equal(s.century(), 19, '19th century')

  s = spacetime('300BC', 'America/New_York')
  t.equal(s.century(), -4, '4rth century bc')

  s = spacetime('2AD', 'America/Chicago')
  t.equal(s.century(), 1, '1st century?')

  t.end()
})
test('the first century bc', (t) => {
  t.equal(spacetime('44 BC', 'UTC').century(), -1, '44 BC')
  t.equal(spacetime('1 BC', 'UTC').century(), -1, '1 BC')
  t.equal(spacetime('99 BC', 'UTC').century(), -1, '99 BC')
  t.equal(spacetime('44 AD', 'UTC').century(), 1, '44 AD')
  t.equal(spacetime('44 BC', 'UTC').json().century, -1, 'json')

  const s = spacetime('Nov 2 2019', 'UTC')
  for (const n of [-3, -2, -1, 1, 2]) {
    t.equal(s.century(n).century(), n, `set ${n}`)
  }
  t.equal(s.century('1st BC').century(), -1, "set '1st BC'")
  t.end()
})

test('set-century', (t) => {
  let s = spacetime('Nov 2 2019', 'America/New_York')
  s.century('2nd')
  t.equal(s.year(), 2019, 'doesnt mutate')

  s = s.century('21st')
  t.equal(s.year(), 2000, '21st century')
  s = s.century(20)
  t.equal(s.year(), 1900, '20 century')
  s = s.century('19th c')
  t.equal(s.year(), 1800, '19th c')
  s = s.century('17c')
  t.equal(s.year(), 1600, '17c')

  s = s.century('1')
  t.equal(s.year(), 0, 'first century starts at astronomical year zero')
  s = s.century('-2')
  t.equal(s.year(), -100, 'second BC century starts at year -100')
  s = s.century(-20)
  t.equal(s.year(), -1900, '20 century bc is -1990')

  t.end()
})

test('get-millennium', (t) => {
  let s = spacetime('Nov 2 2019', 'America/New_York')
  t.equal(s.millennium(), 3, '3rd millennium')
  s = spacetime('Nov 2 1219', 'America/New_York')
  t.equal(s.millennium(), 2, '2nd millennium')
  s = spacetime('83AD', 'America/New_York')
  t.equal(s.millennium(), 1, '1st millennium')
  s = spacetime('83BC', 'America/New_York')
  t.equal(s.millennium(), -1, '-1 millennium')
  s = spacetime('1218BC', 'America/New_York')
  t.equal(s.millennium(), -2, '-2 millennium')
  s = spacetime('2018BC', 'America/New_York')
  t.equal(s.millennium(), -3, '-3 millennium')
  t.end()
})

test('set-millennium', (t) => {
  let s = spacetime.now().year(2019)
  s.millennium('2nd')
  t.equal(s.year(), 2019, 'millennium doesnt mutate')

  s = s.millennium('3rd')
  t.equal(s.year(), 2000, 'millennium year 2000')
  s = s.millennium('2')
  t.equal(s.year(), 1000, 'millennium year 1000')

  s = s.millennium('1st')
  t.equal(s.year(), 1, 'millennium year 1')
  s = s.millennium(1)
  t.equal(s.year(), 1, 'millennium year 1')
  t.end()
})

test('century suffix scanning', (t) => {
  const s = spacetime('2020-06-15', 'UTC')
  t.equal(s.century('20 AD').year(), 1900, 'AD suffix')
  t.equal(s.century('20 B.C.').year(), -1900, 'BC suffix')
  t.equal(s.century('0'.repeat(50000) + '20').year(), 1900, 'long number without an era suffix')
  t.end()
})

test('bce years, like bc', (t) => {
  for (const era of ['BCE', 'bce', 'B.C.E.', 'BC']) {
    const s = spacetime(`500 ${era}`, 'UTC')
    t.equal(s.year(), -500, `500 ${era}`)
    t.equal(s.era(), 'BC', `500 ${era} era`)
  }
  t.equal(spacetime('500BCE', 'UTC').year(), -500, 'without a space')
  t.equal(spacetime('1,200 BCE', 'UTC').year(), -1200, 'with a comma')
  t.equal(spacetime('500 CE', 'UTC').year(), 500, 'ce is still ad')
  t.end()
})
