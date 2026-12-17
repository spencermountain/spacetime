# Creating a spacetime object

```js
import spacetime from 'spacetime' // ESM
// const spacetime = require('spacetime') // CommonJS alternative

spacetime(1489520157124, 'America/Vancouver') // millisecond epoch
spacetime([2017, 5, 2], 'America/Vancouver') // June 2, 2017 (month is 0-based)
spacetime('July 2, 2017 5:01:00', 'UTC') // parsed string
spacetime('2019/05/15', 'UTC')
spacetime('2017-04-03T08:00:00-0700') // fixed-offset timezone: 'etc/gmt+7'
spacetime('2023-01-01T05:30[America/Denver]') // bracketed IANA timezone
spacetime('2017-W14-1', 'UTC') // ISO week date: week-year, week, and weekday (1 is Monday)
spacetime('2017-W14', 'UTC') // the Monday of that week
spacetime({ year: 2019, month: 'june', date: 1 }, 'UTC')
spacetime(new Date(1489520157124), 'UTC') // same instant as the native Date
spacetime.fromUnixSeconds(1489520157, 'UTC') // SECONDS epoch
```

The constructor takes `(input, timezone?, options?)`. `fromUnixSeconds` takes
`(seconds, timezone?, options?)`. If no timezone is supplied or embedded in the
input, spacetime uses the local machine/browser timezone. Prefer an explicit
IANA zone for reproducible results. Fixed-offset `Etc/GMT` names reverse the
sign: `etc/gmt+7` means UTC−07:00 and has no regional DST rules.

The constructor accepts strings, millisecond numbers, native Dates, Spacetime
objects, arrays, date-field objects, and the native Temporal types below. Other
methods have their own input contracts; do not assume all constructor inputs work with every comparison.

## Native Temporal inputs and output

With `globalThis.Temporal` available, pass native objects directly:

```js
const native = Temporal.ZonedDateTime.from('2026-07-15T12:00+09:00[Asia/Tokyo]')
const s = spacetime(native) // keeps the instant and Tokyo timezone
const out = s.toTemporal() // Temporal.ZonedDateTime
```

`Instant`, `PlainDate`, and `PlainDateTime` are also supported. See the
[Temporal guide](./Temporal.md#using-temporal-objects-with-regular-spacetime)
for timezone handling, precision, runtime requirements, and conversion limits.
Enable TypeScript's `ESNext.Temporal` library for full native types; without it,
the return declaration provides a minimal shape.

## Offsets and IANA inputs

a lot of complexity and ambiguity can come from inputs that have offset information and timezone information, because sometimes they can be in conflict:

In all cases, we try our best to provide a consistent API, and to never throw an error on mixed or ambiguous inputs.

```js
//4:20pm
const iso = '2024-01-01T16:20:00'
// inputs that return 4:20pm
spacetime(iso) // 4:20pm local-time
spacetime(iso, 'America/Los_Angeles') // 4:20pm LA-time
spacetime(`${iso}[America/Los_Angeles]`) // 4:20pm LA-time
spacetime(`${iso}-08:00`) // 4:20pm [fixed-8h]
// (consistent iana/offsets)
spacetime(`${iso}-08:00`, 'America/Los_Angeles') // 4:20pm LA-time
spacetime(`${iso}-08:00[America/Los_Angeles]`) // 4:20pm LA-time
spacetime('2024-08-01T16:20:00-07:00[America/Los_Angeles]') // 4:20pm LA-time (august, dst)

// inputs that do not produce 4:20pm
spacetime(`${iso}Z`, 'America/Los_Angeles') // UTC → 8:20am LA-time
// (inconsistent iana/offsets)
spacetime(`${iso}-02:00`, 'America/Los_Angeles') // 4:20pm @-2h → 10:20am LA-time
spacetime(`${iso}+02:00[America/Los_Angeles]`) // 4:20pm @+2h → 6:20am LA-time
spacetime(`${iso}-05:00[America/New_York]`, 'America/Los_Angeles') // 4:20pm NYC → 1:20pm LA-time

// note that when mixing offsets like this, the date can also change
// (afternoon at -8h is already tomorrow in Tokyo)
spacetime(`${iso}-08:00`, 'Asia/Tokyo') // Jan 1 4:20pm @-8h → Jan 2 9:20am Tokyo-time

// any whole-minute offset is its own fixed timezone
spacetime('2024-01-01T16:20:00+05:17') // 4:20pm [fixed +05:17]
```

these inputs could be contrasted with explicit two-step interpretation using `.goto()` and `.set()`:

```js
spacetime('2024-01-01T16:20:00-08:00').goto('America/Los_Angeles') // remains 4:20pm LA-time
spacetime('2024-01-01T16:20:00Z').goto('America/Los_Angeles') // UTC 4:20pm → 8:20am LA-time
spacetime('2024-01-01T16:20:00').goto('America/Los_Angeles') // local 4:20pm →  ? LA-time

spacetime.now('America/Los_Angeles').set('2024-01-01T16:20:00') //4:20pm LA-time
spacetime.now('America/Los_Angeles').time('16:20:00') //4:20pm LA-time
// but heads-up using .set() with offset or timezone info:
spacetime.now('America/Los_Angeles').set('2024-01-01T22:00:00Z') // Jan 1 10pm UTC (leaves LA)
spacetime.now('America/Los_Angeles').set('2024-01-01T22:00:00', 'Asia/Tokyo') // Jan 1 10pm Tokyo-time
```

see MDN's [Temporal/Offset Ambiguity docs](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime#offset_ambiguity) for best-practices and the ISO spec details.

### Non-standard offsets

Non-IANA offsets like `+05:17` are supported as custom timezones. They map to a full-year decimal-offset, with no DST.

```js
spacetime('2024-01-01T16:20:00+05:14') // 4:20pm, +05:14
spacetime('2024-01-01T16:20:00+05:30') // 4:20pm, +05:30
spacetime('2024-01-01T16:20:00+05:00') // 4:20pm, Etc/GMT-5
```

## Current-date and extreme-date helpers

These helpers take `(timezone?, options?)`, with the timezone **first**:

```js
spacetime.now('UTC') // this exact moment
spacetime.today('UTC') // start of today
spacetime.tomorrow('UTC') // start of tomorrow
spacetime.yesterday('UTC') // start of yesterday
spacetime.min('UTC').epoch // -8640000000000000
spacetime.max('UTC').epoch // 8640000000000000
```

`min` and `max` use the native Date epoch limits (roughly −272k to +276k years).
Local/timezone shifts at these extremes can exceed those limits; use the epoch
values as bounds rather than assuming all getters and formatting work there.

## Constructor options (third argument)

```js
spacetime('12/01/2018', 'UTC', { dmy: true }).format('iso-short') // '2018-01-12'
spacetime(123456, 'UTC', { silent: false }) // enable warnings (default: silent)
const partial = spacetime('June 5th', 'UTC', {
  today: { year: 1996, month: 3, date: 4 }
})
partial.format('iso-short') // '1996-06-05'
spacetime('2024-01-03', 'UTC', { weekStart: 0 }).startOf('week').day() // 0 (Sunday)
```

`dmy` changes ambiguous numeric parsing from the default US month/day order.
`weekStart` sets the week boundary (0=Sunday, 1=Monday, the default).
`today` pins the reference date for partial inputs; it is supported at runtime
but is currently absent from the TypeScript constructor-options declaration.

Partial strings assume the first day for `'June 1992'`, the current year for
`'June 5th'`, and January 1 for `'2030'`. `null`, `undefined`, and an empty string
mean now. See [invalid-input edge cases](./README.md#invalid-inputs-and-clamping).
