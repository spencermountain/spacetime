# Reading values

Import `spacetime` as shown in the [usage guide](./README.md).

```js
const s = spacetime('2024-04-03T05:01:00', 'UTC')
s.epoch // milliseconds since 1970 (number; property, not method)
s.tz // 'utc' (property, not method)
s.year() // 2024
s.month() // 3 (0–11, not a name)
s.monthName() // 'april'
s.date() // 3 (1–31, day of month)
s.day() // 3 (0–6, Sunday=0)
s.dayName() // 'wednesday'
s.hour() // 5 (0–23)
s.hour12() // 5 (1–12; midnight and noon both return 12)
s.minute() // 1 (0–59)
s.second() // 0 (0–59)
s.millisecond() // 0 (0–999)
s.time() // '5:01am'
s.quarter() // 2 (1–4)
s.season() // 'spring' (depends on hemisphere)
s.week() // 14 (1–53, ISO-8601 week number; see note below)
s.usWeek() // 14 (1–53, US-style week number; see note below)
s.weekYear() // 2017 (the year .week() belongs to; see note below)
s.usWeekYear() // 2017 (the year .usWeek() belongs to)
s.dayOfYear() // 94 (1–365, or 1–366 in leap years)
s.progress() // fractions for century, decade, year, season, quarter, month, week, day, quarterHour, hour, minute
s.json() // date fields plus timezone and offset (offset in HOURS)
s.epochSeconds() // whole epoch seconds (method)
```

`week()` follows ISO-8601: weeks start on Monday, and week 1 is the week
containing January 4th. The first days of January can belong to week 52 or 53
of the previous year, and the last days of December to week 1 of the next.
Changing `weekStart` does not change this numbering.

`usWeek()` follows the North American convention, as moment, date-fns and Java
do for `en-US`: weeks start on Sunday, and week 1 is the week containing
January 1st. The whole of that week counts as week 1, so the last few days of
December can return `1`. This differs from Excel's `WEEKNUM`, which numbers
those December days 53 or 54. Changing `weekStart` does not change this either.

`weekYear()` and `usWeekYear()` give the year a week number belongs to, which is
what to print beside it. Friday January 1st 2021 is `week()` 53 of `weekYear()` 2020,
and Tuesday December 31st 2024 is week 1 of 2025. `s.format('iso-week-date')` prints
the ISO 8601 week date, like `2020-W53-5`.

`progress(unit)` returns a fraction from 0 to 1 rounded to two decimal places;
without a unit, it returns an object. It measures elapsed time within the unit,
so a day's midpoint need not be noon when DST changes that day's length.

## Boolean and convenience checks

```js
const s = spacetime('2024-02-15T09:00:00', 'UTC')
s.isValid() // true
s.leapYear() // true
s.isAwake() // true (hours 8 through 22 inclusive)
s.isAsleep() // false (inverse of isAwake)
s.daysInMonth() // 29
spacetime('not a date', 'UTC').isValid() // false
```

`isValid()` checks the resulting date, not strict validation of the original
input. Some out-of-range values are clamped; see [edge cases](./README.md#edge-cases).

The internal `.d` property and deprecated `.toLocalDate()` should be avoided;
use `.toNativeDate()` for a native Date at the same instant.
