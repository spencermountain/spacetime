import test from 'tape'
import spacetime from '../_lib/index.ts'

const zones = ['America/New_York', 'Europe/London', 'Europe/Paris', 'Australia/Sydney', 'Australia/Lord_Howe']

// the day that the clocks skip forward, like '03/14'
const springDay = (tz: string): string => {
  const { change, hemisphere } = spacetime.now(tz).timezone()
  const str = hemisphere === 'South' ? change.back : change.start
  return str.split(':')[0]
}

test('parse afternoon times on the day clocks skip forward', (t) => {
  const year = new Date().getUTCFullYear()
  zones.forEach((tz) => {
    const day = springDay(tz)
    for (let h = 12; h < 24; h += 1) {
      const h12 = h === 12 ? 12 : h - 12
      const want = `${String(h).padStart(2, '0')}:30`
      const s = spacetime(`${day}/${year} ${h12}:30pm`, tz)
      t.equal(s.format('{hour-24-pad}:{minute-pad}'), want, `${tz} ${h12}:30pm`)
    }
    const s = spacetime(`${spacetime(`${day}/${year}`, tz).format('{month} {date} {year}')} 2pm`, tz)
    t.equal(s.format('{hour-24-pad}:{minute-pad}'), '14:00', `${tz} 2pm`)
  })
  t.end()
})

test('parse noon and midnight on the day clocks skip forward', (t) => {
  const year = new Date().getUTCFullYear()
  const day = springDay('America/New_York')
  const noon = spacetime(`${day}/${year} 12:15pm`, 'America/New_York')
  t.equal(noon.format('{hour-24-pad}:{minute-pad}'), '12:15', '12:15pm')
  const midnight = spacetime(`${day}/${year} 12:15am`, 'America/New_York')
  t.equal(midnight.format('{hour-24-pad}:{minute-pad}'), '00:15', '12:15am')
  t.end()
})
