# Formatting

Use `format()` for named formats and templates, or `unixFmt()` for Unicode-style
patterns. For numeric values, use [getters](./getters.md) or `.json()`.

```js
import spacetime from 'spacetime'

// Every example below uses this reference date:
const s = spacetime('2017-04-03T17:01:00', 'America/New_York')

s.format('day-short') // 'Mon'
s.format('on {day-short} {date-pad}') // 'on Mon 03'
```

### Pre-built formats

| Token | Example | Aliases | Notes |
| --- | --- | --- | --- |
| `numeric` | `2017/04/03` | `ymd`, `yyyy/mm/dd`, `big-endian` | yyyy/mm/dd |
| `numeric-us` | `04/03/2017` | `mdy`, `mm/dd/yyyy` | mm/dd/yyyy |
| `numeric-uk` | `03/04/2017` | `dd/mm/yyyy`, `dmy`, `little-endian` | dd/mm/yyyy |
| `mm/dd` | `04/03` |  |  |
| `iso` | `2017-04-03T17:01:00.000-04:00` | `iso 8601` |  |
| `iso-short` | `2017-04-03` |  |  |
| `iso-utc` | `2017-04-03T21:01:00.000Z` |  | same instant in UTC |
| `iso-full` | `2017-04-03T17:01:00-04:00[America/New_York]` |  |  |
| `sql` | `2017-04-03 17:01:00` | `iso 9075` | no timezone offset |
| `json` | `{ year: 2017, month: 3, ... }` |  | returns an object of date fields, not a string |
| `nice` | `Apr 3rd, 5:01pm` | `nice-short` |  |
| `nice-24` | `Apr 3rd, 17:01` | `nice-short-24` |  |
| `nice-year` | `Apr 3rd, 2017` |  |  |
| `nice-day` | `Mon Apr 3rd` | `day-nice` |  |
| `nice-full` | `Monday April 3rd, 5:01pm` |  |  |
| `nice-full-24` | `Monday April 3rd, 17:01` |  |  |

### Specific fields

| Token | Example | Aliases | Notes |
| --- | --- | --- | --- |
| `day` | `Monday` | `day-name` |  |
| `day-short` | `Mon` |  |  |
| `day-number` | `1` | `day-num` | weekday number (Sunday = 0) |
| `day-ordinal` | `1st` |  | weekday ordinal (Sunday = 0) |
| `day-pad` | `01` |  | padded weekday number (Sunday = 0) |
| `date` | `3` |  | day of the month |
| `date-ordinal` | `3rd` |  |  |
| `date-pad` | `03` |  |  |
| `month` | `April` | `month-name` |  |
| `month-short` | `Apr` |  |  |
| `month-number` | `3` | `month-num` | zero-based month |
| `month-ordinal` | `3rd` |  | zero-based month ordinal |
| `month-pad` | `03` |  | padded zero-based month |
| `iso-month` | `04` | `month-iso` | padded one-based month |
| `year` | `2017` |  |  |
| `year-short` | `'17` |  | includes a leading apostrophe |
| `iso-year` | `2017` | `year-iso` |  |
| `iso-week` | `14` | `week` | ISO-8601 week of the year |
| `iso-week-pad` | `14` | `week-pad` | padded ISO-8601 week of the year |
| `us-week` | `14` |  | US-style week of the year, like moment's `w` (Sunday start, week 1 contains Jan 1) |
| `us-week-pad` | `14` |  | padded US-style week of the year |
| `time` | `5:01pm` | `time-12`, `time-h12` |  |
| `time-24` | `17:01` | `time-h24` | hour is not padded: `0:05` |
| `time-24-pad` | `17:01` |  | padded hour: `00:05` |
| `hour` | `5` |  | 12-hour clock |
| `hour-pad` | `05` |  | padded 12-hour clock |
| `hour-24` | `17` |  | 24-hour clock |
| `hour-24-pad` | `17` |  | padded 24-hour clock |
| `minute` | `1` |  |  |
| `minute-pad` | `01` |  |  |
| `second` | `""` |  | empty string when seconds are zero |
| `second-pad` | `00` |  |  |
| `millisecond` | `""` |  | empty string when milliseconds are zero |
| `millisecond-pad` | `000` |  |  |
| `ampm` | `pm` |  |  |
| `AMPM` | `PM` |  |  |
| `quarter` | `Q2` |  |  |
| `season` | `Spring` |  |  |
| `era` | `AD` |  |  |
| `timezone` | `America/New_York` | `tz`, `iana` |  |
| `timezone-short` | `EDT` |  | short English name for this instant; see below |
| `offset` | `-04:00` |  |  |

`timezone-short` uses the runtime's optional `Intl.DateTimeFormat` display data
with the instance's timezone and timestamp. For example,
`spacetime('2024-01-15', 'America/Chicago').format('{timezone-short}')` returns
`CST`, while the same zone in July returns `CDT`. It does not use the host's
timezone or today's date.

The label depends on the runtime's timezone data and may be a short offset such
as `GMT+1` instead of an acronym. If `Intl` is unavailable or does not recognize
the zone, the token uses spacetime's offset, for example `UTC+05:45` or `UTC`.
Timezone calculations continue to use spacetime's own data. Use `timezone` for
an IANA identifier; short names such as `CST` are ambiguous and should not be
used as timezone identifiers.

## Inline templates with `{}`

Named tokens and aliases also work inside braces. `{time}` already includes AM/PM.
Use `iso-month` for a one-based padded month; `month-pad` is zero-based.
An unknown token inside braces becomes an empty string, and an unknown bare name
falls back to `iso-short`. Create the date with `{ silent: false }` to log a warning for either.

- `'{iso-year}-{iso-month}-{date-pad}'`  →  ***2017-04-03***
- `"{hour} o'clock"`  →  ***5 o'clock***
- `'{time} sharp'`  →  ***5:01pm sharp***
- `'{day}, {month} {date-ordinal}, {year}'`  →  ***Monday, April 3rd, 2017***
- `'{hour-24-pad}:{minute-pad}:{second-pad}'`  →  ***17:01:00***

## `unixFmt(pattern)` — all supported Unicode-style tokens

This is a separate token system from `format()`, using the same `s` defined above.
Tokens are case-sensitive. The list includes every supported token and alias;
other Moment or Unicode tokens may not be supported. `""` means an empty string.

| Token | Example | Aliases | Notes |
| --- | --- | --- | --- |
| `G` | `AD` | `GG`, `GGG` | era |
| `GGGG` | `Anno Domini` |  | full era name |
| `y` | `2017` | `Y`, `yyy`, `YYY`, `yyyy`, `YYYY` | year |
| `yy` | `17` | `YY` | two-digit year |
| `yyyyy` | `02017` |  | year with a leading zero |
| `Q` | `2` | `q`, `QQ`, `qq` | quarter number |
| `QQQ` | `Q2` | `qqq` | short quarter |
| `QQQQ` | `2nd quarter` | `qqqq` | long quarter |
| `M` | `4` | `L` | one-based month |
| `MM` | `04` | `LL` | padded one-based month |
| `MMM` | `Apr` | `LLL` | short month name |
| `MMMM` | `April` | `LLLL` | full month name |
| `MMMMM` | `A` | `LLLLL` | first letter of month |
| `w` | `14` |  | US-style week of the year, like moment |
| `ww` | `14` |  | padded US-style week of the year |
| `W` | `14` |  | ISO-8601 week of the year |
| `WW` | `14` |  | padded ISO-8601 week of the year |
| `d` | `3` |  | day of the month |
| `dd` | `03` |  | padded day of the month |
| `D` | `93` |  | day of the year |
| `DD` | `93` |  | day of the year, at least two digits |
| `DDD` | `093` |  | day of the year, three digits |
| `E` | `Mon` | `EE`, `EEE`, `eee`, `ccc` | short weekday name |
| `EEEE` | `Monday` | `eeee`, `cccc` | full weekday name |
| `EEEEE` | `M` | `eeeee`, `ccccc` | first letter of weekday |
| `EEEEEE` | `Mo` | `eeeeee`, `cccccc` | two-letter weekday |
| `e` | `1` | `c`, `ee`, `cc` | weekday number (Sunday = 0) |
| `a` | `PM` | `aa`, `aaa`, `aaaa` | AM/PM |
| `h` | `5` |  | 12-hour clock (1-12) |
| `hh` | `05` |  | padded 12-hour clock |
| `H` | `17` |  | 24-hour clock (0-23) |
| `HH` | `17` |  | padded 24-hour clock |
| `K` | `5` |  | 12-hour clock from zero (0-11) |
| `KK` | `05` |  | padded 12-hour clock from zero |
| `k` | `17` |  | 24-hour clock from one (1-24, midnight is 24) |
| `kk` | `17` |  | padded 24-hour clock from one |
| `m` | `1` |  | minute |
| `mm` | `01` |  | padded minute |
| `s` | `0` |  | second |
| `ss` | `00` |  | padded second |
| `S` | `0` |  | tenths of a second |
| `SS` | `00` |  | hundredths of a second |
| `SSS` | `000` |  | milliseconds, three digits |
| `SSSS` | `0000` |  | milliseconds, padded with a trailing zero |
| `A` | `61260000` |  | elapsed milliseconds since the start of the day |
| `z` | `America/New_York` | `v`, `zz`, `vv`, `zzz`, `vvv`, `zzzz`, `vvvv` | timezone name |
| `Z` | `-0400` | `V`, `ZZ`, `VV`, `ZZZ`, `VVV` | UTC offset without colon |
| `ZZZZ` | `-04:00` | `VVVV` | UTC offset with colon |
| `X` | `1491253260` |  | epoch in seconds, like moment |
| `x` | `1491253260000` |  | epoch in milliseconds, like moment |
| `XX` | `-0400` |  | ISO offset without colon; `Z` for UTC |
| `XXX` | `-04:00` |  | ISO offset with colon; `Z` for UTC |
| `xx` | `-0400` |  | ISO offset without colon; `+0000` for UTC |
| `xxx` | `-04:00` |  | ISO offset with colon; `+00:00` for UTC |
| `O` | `GMT-4` |  | short GMT offset; `GMT` for UTC |
| `OOOO` | `GMT-04:00` |  | long GMT offset; `GMT` for UTC |

Combine tokens into a pattern, and quote literal text with single quotes.
Use `''` for a literal apostrophe, inside or outside quoted text.

- `s.unixFmt("yyyy.MM.dd h:mm a")`  →  ***2017.04.03 5:01 PM***
- `s.unixFmt("yyyy.MMM.dd h:mm a")`  →  ***2017.Apr.03 5:01 PM***
- `s.unixFmt("yyyy-MM-dd'T'HH:mm:ss ZZZZ")`  →  ***2017-04-03T17:01:00 -04:00***
- `s.unixFmt("h 'hours' a")`  →  ***5 hours PM***
- `s.unixFmt("''")`  →  ***'***
- `s.unixFmt("h 'o''clock' a")`  →  ***5 o'clock PM***

## Other helpers

These examples also use the same `s` defined above.

```js
s.iso() // '2017-04-03T17:01:00.000-04:00'
s.isoFull() // '2017-04-03T17:01:00-04:00[America/New_York]'
s.toNativeDate().getTime() === s.epoch // true
```

`iso(value)` and `isoFull(value)` parse a new date and return a new object.
`toNativeDate()` preserves the instant; native Date objects do not retain the
IANA timezone, and their local getters use the host timezone. `toLocalDate()`
is a deprecated alias. `log()` prints a date for debugging and returns the receiver;
`debug()` does the same with the time, timezone name, and current offset.
