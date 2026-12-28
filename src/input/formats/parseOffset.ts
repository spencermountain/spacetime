// an offset written apart from the clock - '28 Jun 2019 16:26:14 -0500', or '2019-06-28 16:26:14 UTC'
// the year may come after it, and a comment may follow - 'Jun 28 16:26:14 +0000 2019', '… +0000 (UTC)'
const spaced = /(:[0-9]{2}(?:\.[0-9]+)?(?: ?[ap]m)?(?: [0-9]{4})?)(?: ?(gmt|utc)| (z|[+-][0-9]{2}(?::?[0-9]{2})?))( [0-9]{4})?(?: \([^()]*\))?$/i

// take the offset out of a date-string, so any template can read the rest
export const splitOffset = (str: string): { str: string; offset?: string } => {
  const m = str.match(spaced)
  if (m === null) {
    return { str }
  }
  const [end, clock, name, offset = 'Z', year = ''] = m
  return {
    str: str.slice(0, -end.length) + clock + year,
    offset: /gmt/i.test(name) ? '+00:00' : offset
  }
}

// pull-apart ISO offsets, like "+0100", into hours east of utc
// (null means there is no offset to use)
export const offsetHours = (offset?: string): number | null => {
  if (!offset) {
    return null
  }
  offset = offset.trim().toLowerCase()
  if (offset === 'z') {
    return 0
  }
  // Split hh:mm, hhmm or hh before converting minutes to fractional hours.
  const match = offset.match(/^([+-]?)([0-9]{2})(?::?([0-9]{2}))?$/)
  if (!match) {
    return null
  }
  const hours = Number(match[2])
  const minutes = Number(match[3] || 0)
  if (hours > 23 || minutes > 59) {
    return null
  }
  // (avoid a negative zero)
  return (hours + (minutes / 60)) * (match[1] === '-' ? -1 : 1) || 0
}
