import ms from '../../data/milliseconds.ts'

// Pair weeks from the first configured week start on or after 1970-01-01.
// Use the local calendar date so offset changes never shift the cycle.
const isSecondWeek = (year: number, month: number, date: number): boolean => {
  const day = new Date(0).setUTCFullYear(year, month, date)
  return Math.floor(day / ms.week) % 2 !== 0
}

export default isSecondWeek
