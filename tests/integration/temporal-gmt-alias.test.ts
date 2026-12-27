import test from 'tape'
import spacetime from '../_lib/index.ts'

const options = { skip: !globalThis.Temporal }

// 'GMT+2' finds the 'utc/gmt+2' alias, which is not an iana name
test('main library: Temporal output for the utc/gmt aliases', options, (t) => {
  const T = globalThis.Temporal
  const arr: [string, string][] = [
    ['GMT+2', '-02:00'],
    ['gmt-3', '+03:00'],
    ['utc/gmt+10', '-10:00'],
    ['UTC/GMT-14', '+14:00']
  ]
  arr.forEach(([tz, offset]) => {
    const s = spacetime('2024-01-15T12:00:00', tz)
    let native: ReturnType<typeof s.toTemporal> | undefined
    t.doesNotThrow(() => {
      native = s.toTemporal()
    }, `${tz} toTemporal`)
    t.equal(native?.epochMilliseconds, s.epoch, `${tz} toTemporal moment`)
    t.equal(native?.offset, offset, `${tz} toTemporal offset`)
    let date: ReturnType<typeof spacetime> | undefined
    t.doesNotThrow(() => {
      date = spacetime(T.PlainDate.from('2024-01-15'), tz)
    }, `${tz} PlainDate input`)
    t.equal(date?.iso(), `2024-01-15T00:00:00.000${offset}`, `${tz} PlainDate date`)
  })
  t.end()
})

test('main library: every utc/gmt alias converts to Temporal', options, (t) => {
  const names = Object.keys(spacetime.timezones()).filter((name) => name.startsWith('utc/'))
  t.equal(names.length, 29, 'from utc/gmt-14 to utc/gmt+14')
  names.forEach((name) => {
    const s = spacetime(Date.UTC(2024, 0, 15, 12), name)
    t.doesNotThrow(() => s.toTemporal(), name)
  })
  t.end()
})
