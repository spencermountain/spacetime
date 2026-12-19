import type { Spacetime, GetSet } from '../../types/index.ts'

type Setter = (s: Spacetime, n: number | string, goFwd?: boolean) => number

// a getter, or a setter that clones and moves the epoch - eg .hour() and .hour(n)
const getSet = <T>(get: (s: Spacetime) => T, set: Setter): GetSet<T, number | string> =>
  function (this: Spacetime, num?: number | string, goFwd?: boolean) {
    if (num !== undefined) {
      const s = this.clone()
      s.epoch = set(s, num, goFwd)
      return s
    }
    return get(this)
  } as GetSet<T, number | string>

export default getSet
