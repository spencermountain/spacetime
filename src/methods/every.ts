import { normalize } from '../fns.ts'
import { short, long } from '../data/days.ts'
import ceil from './ceil.ts'
import type { Spacetime, SpacetimeInput, TimeUnit } from '../types/index.ts'

//is it 'wednesday'?
const isDay = function (unit: TimeUnit): boolean {
  if (short().find((s) => s === unit)) {
    return true
  }
  if (long().find((s) => s === unit)) {
    return true
  }
  return false
}

// return a list of the weeks/months/days between a -> b
// returns spacetime objects in the timezone of the input
const every = function (start: Spacetime, unit: TimeUnit, to: SpacetimeInput, stepCount = 1): Spacetime[] {
  if (!unit || (!to && to !== 0) || !Number.isInteger(stepCount) || stepCount <= 0) {
    return []
  }
  //cleanup unit param
  unit = normalize(unit)
  //cleanup to param
  let end = start.clone().set(to)
  if (!start.isValid() || !end.isValid()) {
    return []
  }
  //swap them, if they're backwards
  if (start.isAfter(end)) {
    const tmp = start
    start = end
    end = tmp
  }
  //prevent going beyond end if unit/stepCount > than the range
  //(these units have no such limit - a shorter range can still hold a result)
  const unbounded = ['quarterhour', 'fortnight', 'millennium']
  if (!unbounded.includes(unit) && start.diff(end, unit) < stepCount) {
    return []
  }
  //support 'every wednesday'
  let d = start.clone()
  if (isDay(unit)) {
    // the first of these weekdays that begins on or after the start
    d = ceil(d, 'date').day(unit, true).startOf('day')
    unit = 'week'
  } else {
    const first = d.startOf(unit)
    if (first.isBefore(start)) {
      d = d.next(unit)
    }
  }
  const calendar = unit === 'date' || unit === 'week'
  //okay, actually start doing it
  const result = []
  for (; d.isBefore(end);) {
    result.push(d)
    let next = d.add(stepCount, unit)
    // A skipped midnight can start a day or week at 1am. Don't carry that hour forward.
    if (calendar && d.hour() !== 0) {
      next = next.startOf('day')
    }
    // Stop if arithmetic cannot advance the cursor.
    if (!next.isValid() || next.epoch <= d.epoch) {
      break
    }
    d = next
  }
  return result
}
export default every
