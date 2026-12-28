# Changing values

Import `spacetime` as shown in the [usage guide](./README.md).

## Set a specific unit

These setters return a new object. Capture the result to keep the change.

```js
const s = spacetime('2024-06-15T14:30:00', 'UTC')
s.hour(5).time() // '5:30am' (minutes preserved)
s.date(10).date() // 10
s.month('march').format('iso-short') // '2024-03-15' (day preserved)
s.quarter(2).iso() // '2024-04-01T00:00:00.000Z'
s.week(10).iso() // '2024-03-04T00:00:00.000Z' (monday, midnight)
s.time('4:30pm').time() // '4:30pm'
s.set('march 5th 2020').format('iso-short') // '2020-03-05'
s.time() // '2:30pm' (original unchanged)
```

Most unit setters keep the fields they do not name, so `hour(5)` preserves the
minutes. `week()`, `usWeek()`, and `quarter()` instead move to the first day of
that period at midnight.
`weekYear(n)` and `usWeekYear(n)` behave like `year(n)` but keep the week number and
weekday instead of the month and date, so `s.weekYear(2020)` from Monday of week 14
lands on Monday of week 14 in 2020.

`set(input, timezone?)` parses a new input. Its second argument is a timezone
string, **not** a direction boolean. For an existing date, use `goto(tz)` or
`timezone(tz)` according to the [timezone guide](./timezones.md).

## The `goForward` argument

Unit setters such as `day`, `month`, `date`, `hour`, and `time` accept a boolean
second argument: `true` moves forward if the result would be earlier; `false`
moves backward if it would be later. Equality is allowed; this does not mean
“strictly next.” Without it, `day()` shifts by weekday number without choosing
the nearest occurrence or consulting `weekStart`.

```js
const s = spacetime('2024-01-03T17:00:00', 'UTC') // Wednesday
s.day('monday').format('iso-short') // '2024-01-01'
s.day('monday', true).format('iso-short') // '2024-01-08'
s.day('monday', false).format('iso-short') // '2024-01-01'
s.time('4:00pm', true).iso() // '2024-01-04T16:00:00.000Z'

const monday = spacetime('2024-01-01T09:00:00', 'UTC')
monday.day('monday', true).epoch === monday.epoch // true
```

## Add, subtract, and round

```js
let s = spacetime('2024-01-15T14:37:00', 'UTC')
s = s.add(1, 'week')
s = s.subtract(2, 'months').add(1, 'day') // capture each chain's result
s.startOf('day').time() // '12:00am'
s.endOf('quarter').iso() // '2023-12-31T23:59:59.999Z'
s.next('month').format('iso-short') // '2023-12-01'
s.last('year').format('iso-short') // '2022-01-01'
s.nearest('hour').time() // '3:00pm'
s.nearest('quarterHour').time() // '2:30pm'
s.floor('hour').time() // '2:00pm' (same as startOf)
s.ceil('hour').time() // '3:00pm'
```

`floor`, `ceil`, and `nearest` leave a date alone when it is already on a boundary,
so they are safe to call repeatedly. `next` always moves forward:

```js
const s = spacetime('2024-01-15T14:00:00', 'UTC')
s.ceil('hour').time() // '2:00pm'
s.ceil('hour').ceil('hour').time() // '2:00pm'
s.next('hour').time() // '3:00pm'
```

When a date is exactly halfway between two boundaries, `nearest` rounds down to
the earlier one: 2:30pm to the nearest hour is 2:00pm.

`startOf`, `endOf`, `next`, `last`, `floor`, `ceil`, and `nearest` all accept
`fortnight`, `season`, `decade`, and `century`; all but `nearest` also accept
`millennium`. Seasons begin on the first of March, June,
September, and December in both hemispheres.

Whole calendar-day and week arithmetic preserve clock time across DST where that time
exists. Hours measure elapsed time. See [edge cases](./README.md#edge-cases).

### Fractional arithmetic

`add` and `subtract` accept decimal amounts, including negative values:

```js
const s = spacetime('2020-06-15T00:00:00', 'UTC')
s.add(2.5, 'days').iso() // '2020-06-17T12:00:00.000Z'
s.add(0.5, 'month').iso() // '2020-06-29T00:00:00.000Z'
```

Results round to a smaller unit boundary, clearing smaller fields:

| Input unit | Result precision |
| --- | --- |
| `second` | Millisecond |
| `minute` | Second |
| `hour`, `quarterHour` | Minute |
| `day` / `date`, `week` | Hour |
| `month`, `quarter`, `season`, `year` | Day (midnight) |

Exact ties round toward the starting time, so `add` and `subtract` mirror each
other. A result always stays between the whole amounts on either side of it. If
rounding would pass one of them, the exact time is kept instead:

```js
const s = spacetime('2020-06-15T12:10:00', 'UTC')
s.add(0.001, 'day').iso() // '2020-06-15T12:11:26.400Z', rounding would go back to 12:00
```

Fractional days and weeks use elapsed time: half a day is 12 hours, even across
DST. On a 23-hour day, amounts close to 1 stop at the result of `add(1, 'day')`.
For months through years, the whole part uses calendar arithmetic first, then
the fraction uses the resulting unit's duration. Fractional months are the
exception: they use 28 days, so half a month is always 14 days. Fractional
decades, centuries, and millennia convert to years first.

Rounding happens on every call: `0.1` day rounds to two hours, so ten additions
produce 20 hours. Two half-month additions produce 28 days, not a calendar month.
Combine amounts in one call to avoid accumulating rounding differences.

## Units depend on the method

Common arithmetic units include `millisecond`, `second`, `minute`, `quarterHour`,
`hour`, `day` (alias `date`), `week`, `fortnight`, `month`, `quarter`, `season`, `year`,
`decade`, `century`, and `millennium`. Arithmetic accepts plurals such as `days` and `months`.
Do not assume every method implements every `TimeUnit` from the TypeScript union.

See the [API reference](./API.md#arithmetic-and-boundaries) for supported units
and [comparisons](./comparisons.md) for differences and iteration.

See [mutation exceptions](./README.md#mutation-and-shared-state) for
`epochSeconds(value)` and configuration methods.
