import assert from 'node:assert/strict'
import { writeSync } from 'node:fs'
import spacetime, { call } from '../_lib/index.ts'

const units = ['year', 'month', 'date', 'hour', 'minute', 'second', 'millisecond']
const upper = [9999, 11, 31, 23, 59, 59, 999]
const base = spacetime('2026-01-01', 'America/New_York')

units.forEach((unit, i) => {
  // Include fractions on both sides of the last whole value.
  for (const value of [0.5, upper[i] - 0.5, upper[i] + 0.5]) {
    const parts = [2026, 0, 1, 0, 0, 0, 0]
    parts[i] = value
    writeSync(1, `object ${unit} ${value}\n`)
    spacetime({ [unit]: value }, 'UTC')
    writeSync(1, `array ${unit} ${value}\n`)
    spacetime(parts, 'UTC')
    writeSync(1, `setter ${unit} ${value}\n`)
    call(base, unit, value)
  }
})

// Hold the clock still to exercise both directions even with valid targets.
if (process.env.TESTENV !== 'prod') {
  const { default: walkTo } = await import('../../src/methods/set/walk.ts')
  for (const target of [{ year: 2025 }, { month: 1 }, { hour: 1 }]) {
    writeSync(1, `stalled clock ${JSON.stringify(target)}\n`)
    const s = base.clone()
    Object.defineProperty(s, 'd', { value: s.d })
    walkTo(s, target)
    assert.equal(s.epoch, null)
  }
}
