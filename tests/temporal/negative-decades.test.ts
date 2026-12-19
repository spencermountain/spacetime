import test from 'tape'
import spacetime from '../../src/temporal/index.ts'
import main from '../../src/index.ts'
const options = { skip: !globalThis.Temporal }

const epochAt = (year: number, month = 0) => {
  const date = new Date(0)
  date.setUTCFullYear(year, month, 1)
  return date.getTime()
}

test('Temporal decade boundaries contain dates before astronomical year zero', options, (t) => {
  for (const year of [-1954, -11, -10, -5, -1, 0, 9, 10, 2026]) {
    const epoch = epochAt(year, 5)
    const s = spacetime(epoch, 'UTC')
    const first = Math.floor(year / 10) * 10
    const start = epochAt(first)
    const end = epochAt(first + 10) - 1
    t.equal(s.startOf('decade').epoch, start, `${year} start`)
    t.equal(s.endOf('decade').epoch, end, `${year} end`)
    t.equal(s.next('decade').epoch, end + 1, `${year} next`)
    t.equal(s.decade(), first, `${year} decade getter`)
    t.equal(s.json().decade, first, `${year} json decade`)
    t.equal(s.progress('decade'), (epoch - start) / (end + 1 - start), `${year} progress`)
    t.equal(s.startOf('decade').epoch, main(epoch, 'UTC').startOf('decade').epoch, `${year} matches the main library`)
    t.equal(s.epoch, epoch, `${year} source is unchanged`)
  }
  t.end()
})

test('Temporal negative decade comparisons', options, (t) => {
  const s = spacetime(epochAt(-1), 'UTC')
  t.equal(s.isSame(spacetime(epochAt(-10), 'UTC'), 'decade'), true, '-10 through -1 share a decade')
  t.equal(s.isSame(spacetime(epochAt(0), 'UTC'), 'decade'), false, 'year zero starts the next decade')
  t.end()
})
