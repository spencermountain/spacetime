import { beADate } from '../../fns.ts'
import toISO from './_iso.ts'
import getDiff from './getDiff.ts'
import soften from './soften.ts'
import {
  pastString,
  futureString,
  nowString,
  presentString,
  pastDistanceString,
  futureDistanceString
} from '../../data/distance.ts'
import type { Spacetime, SpacetimeInput } from '../../types/index.ts'
//by spencermountain + Shaun Grady

//create the human-readable diff between the two dates
const since = (start: Spacetime, input: SpacetimeInput) => {
  let end = beADate(input, start)
  // count in the receiver's timezone, like diff()
  if (end.tz !== start.tz) {
    end = end.goto(start.tz)
  }
  const diff = getDiff(start, end)
  const isNow = Object.values(diff).every((v) => !v)
  if (isNow === true) {
    return {
      diff,
      rounded: nowString(),
      qualified: nowString(),
      precise: nowString(),
      abbreviated: [],
      iso: 'P0Y0M0DT0H0M0S',
      direction: presentString()
    }
  }
  let precise
  let direction = futureString()

  let { rounded, qualified } = soften(diff)
  const { englishValues, abbreviated } = soften(diff)

  //make them into a string
  precise = englishValues.splice(0, 2).join(', ')
  //handle before/after logic
  if (start.isAfter(end) === true) {
    rounded = pastDistanceString(rounded)
    qualified = pastDistanceString(qualified)
    precise = pastDistanceString(precise)
    direction = pastString()
  } else {
    rounded = futureDistanceString(rounded)
    qualified = futureDistanceString(qualified)
    precise = futureDistanceString(precise)
  }
  // https://en.wikipedia.org/wiki/ISO_8601#Durations
  // P[n]Y[n]M[n]DT[n]H[n]M[n]S
  const iso = toISO(diff)
  return {
    diff,
    rounded,
    qualified,
    precise,
    abbreviated,
    iso,
    direction
  }
}

export default since
