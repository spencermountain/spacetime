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

| Token          | Example                                       | Aliases                              | Notes                                          |
| -------------- | --------------------------------------------- | ------------------------------------ | ---------------------------------------------- |
| `numeric`      | `2017/04/03`                                  | `ymd`, `yyyy/mm/dd`, `big-endian`    | yyyy/mm/dd                                     |
| `numeric-us`   | `04/03/2017`                                  | `mdy`, `mm/dd/yyyy`                  | mm/dd/yyyy                                     |
| `numeric-uk`   | `03/04/2017`                                  | `dd/mm/yyyy`, `dmy`, `little-endian` | dd/mm/yyyy                                     |
| `mm/dd`        | `04/03`                                       |                                      |                                                |
| `iso`          | `2017-04-03T17:01:00.000-04:00`               | `iso 8601`                           |                                                |
| `iso-short`    | `2017-04-03`                                  |                                      |                                                |
| `iso-utc`      | `2017-04-03T21:01:00.000Z`                    |                                      | same instant in UTC                            |
| `iso-full`     | `2017-04-03T17:01:00-04:00[America/New_York]` |                                      |                                                |
| `sql`          | `2017-04-03 17:01:00`                         | `iso 9075`                           | no timezone offset                             |
| `json`         | `{ year: 2017, month: 3, ... }`               |                                      | returns an object of date fields, not a string |
| `nice`         | `Apr 3rd, 5:01pm`                             | `nice-short`                         |                                                |
| `nice-24`      | `Apr 3rd, 17:01`                              | `nice-short-24`                      |                                                |
| `nice-year`    | `Apr 3rd, 2017`                               |                                      |                                                |
| `nice-day`     | `Mon Apr 3rd`                                 | `day-nice`                           |                                                |
| `nice-full`    | `Monday April 3rd, 5:01pm`                    |                                      |                                                |
| `nice-full-24` | `Monday April 3rd, 17:01`                     |                                      |                                                |

### Specific fields

| Token             | Example            | Aliases               | Notes                                                                              |
| ----------------- | ------------------ | --------------------- | ---------------------------------------------------------------------------------- |
| `day`             | `Monday`           | `day-name`            |                                                                                    |
| `day-short`       | `Mon`              |                       |                                                                                    |
| `day-number`      | `1`                | `day-num`             | weekday number (Sunday = 0)                                                        |
| `day-ordinal`     | `1st`              |                       | weekday ordinal (Sunday = 0)                                                       |
| `day-pad`         | `01`               |                       | padded weekday number (Sunday = 0)                                                 |
| `date`            | `3`                |                       | day of the month                                                                   |
| `date-ordinal`    | `3rd`              |                       |                                                                                    |
| `date-pad`        | `03`               |                       |                                                                                    |
| `month`           | `April`            | `month-name`          |                                                                                    |
| `month-short`     | `Apr`              |                       |                                                                                    |
| `month-number`    | `3`                | `month-num`           | zero-based month                                                                   |
| `month-ordinal`   | `3rd`              |                       | zero-based month ordinal                                                           |
| `month-pad`       | `03`               |                       | padded zero-based month                                                            |
| `iso-month`       | `04`               | `month-iso`           | padded one-based month                                                             |
| `year`            | `2017`             |                       |                                                                                    |
| `year-short`      | `'17`              |                       | includes a leading apostrophe                                                      |
| `iso-year`        | `2017`             | `year-iso`            |                                                                                    |
| `iso-week`        | `14`               | `week`                | ISO-8601 week of the year                                                          |
| `iso-week-pad`    | `14`               | `week-pad`            | padded ISO-8601 week of the year                                                   |
| `us-week`         | `14`               |                       | US-style week of the year, like moment's `w` (Sunday start, week 1 contains Jan 1) |
| `us-week-pad`     | `14`               |                       | padded US-style week of the year                                                   |
| `time`            | `5:01pm`           | `time-12`, `time-h12` |                                                                                    |
| `time-24`         | `17:01`            | `time-h24`            | hour is not padded: `0:05`                                                         |
| `time-24-pad`     | `17:01`            |                       | padded hour: `00:05`                                                               |
| `hour`            | `5`                |                       | 12-hour clock                                                                      |
| `hour-pad`        | `05`               |                       | padded 12-hour clock                                                               |
| `hour-24`         | `17`               |                       | 24-hour clock                                                                      |
| `hour-24-pad`     | `17`               |                       | padded 24-hour clock                                                               |
| `minute`          | `1`                |                       |                                                                                    |
| `minute-pad`      | `01`               |                       |                                                                                    |
| `second`          | `""`               |                       | empty string when seconds are zero                                                 |
| `second-pad`      | `00`               |                       |                                                                                    |
| `millisecond`     | `""`               |                       | empty string when milliseconds are zero                                            |
| `millisecond-pad` | `000`              |                       |                                                                                    |
| `ampm`            | `pm`               |                       |                                                                                    |
| `AMPM`            | `PM`               |                       |                                                                                    |
| `quarter`         | `Q2`               |                       |                                                                                    |
| `season`          | `Spring`           |                       |                                                                                    |
| `era`             | `AD`               |                       |                                                                                    |
| `timezone`        | `America/New_York` | `tz`, `iana`          |                                                                                    |
| `timezone-short`  | `EDT`              |                       | short English name for this instant; see below                                     |
| `offset`          | `-04:00`           |                       |                                                                                    |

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

### Inline templates with `{}`

Named tokens and aliases also work inside braces. `{time}` already includes AM/PM.
Use `iso-month` for a one-based padded month; `month-pad` is zero-based.
An unknown token inside braces becomes an empty string, and an unknown bare name
falls back to `iso-short`. Create the date with `{ silent: false }` to log a warning for either.

- `'{iso-year}-{iso-month}-{date-pad}'` → _**2017-04-03**_
- `"{hour} o'clock"` → _**5 o'clock**_
- `'{time} sharp'` → _**5:01pm sharp**_
- `'{day}, {month} {date-ordinal}, {year}'` → _**Monday, April 3rd, 2017**_
- `'{hour-24-pad}:{minute-pad}:{second-pad}'` → _**17:01:00**_

<br/>
<br/>

## `unixFmt(pattern)` — all supported Unicode-style tokens

This is a separate token system from `format()`, using the same `s` defined above.
Tokens are case-sensitive. The list includes every supported token and alias;
other Moment or Unicode tokens may not be supported. `""` means an empty string.

| Token    | Example            | Aliases                                       | Notes                                           |
| -------- | ------------------ | --------------------------------------------- | ----------------------------------------------- |
| `G`      | `AD`               | `GG`, `GGG`                                   | era                                             |
| `GGGG`   | `Anno Domini`      |                                               | full era name                                   |
| `y`      | `2017`             | `Y`, `yyy`, `YYY`, `yyyy`, `YYYY`             | year                                            |
| `yy`     | `17`               | `YY`                                          | two-digit year                                  |
| `yyyyy`  | `02017`            |                                               | year with a leading zero                        |
| `Q`      | `2`                | `q`, `QQ`, `qq`                               | quarter number                                  |
| `QQQ`    | `Q2`               | `qqq`                                         | short quarter                                   |
| `QQQQ`   | `2nd quarter`      | `qqqq`                                        | long quarter                                    |
| `M`      | `4`                | `L`                                           | one-based month                                 |
| `MM`     | `04`               | `LL`                                          | padded one-based month                          |
| `MMM`    | `Apr`              | `LLL`                                         | short month name                                |
| `MMMM`   | `April`            | `LLLL`                                        | full month name                                 |
| `MMMMM`  | `A`                | `LLLLL`                                       | first letter of month                           |
| `w`      | `14`               |                                               | US-style week of the year, like moment          |
| `ww`     | `14`               |                                               | padded US-style week of the year                |
| `W`      | `14`               |                                               | ISO-8601 week of the year                       |
| `WW`     | `14`               |                                               | padded ISO-8601 week of the year                |
| `d`      | `3`                |                                               | day of the month                                |
| `dd`     | `03`               |                                               | padded day of the month                         |
| `D`      | `93`               |                                               | day of the year                                 |
| `DD`     | `93`               |                                               | day of the year, at least two digits            |
| `DDD`    | `093`              |                                               | day of the year, three digits                   |
| `E`      | `Mon`              | `EE`, `EEE`, `eee`, `ccc`                     | short weekday name                              |
| `EEEE`   | `Monday`           | `eeee`, `cccc`                                | full weekday name                               |
| `EEEEE`  | `M`                | `eeeee`, `ccccc`                              | first letter of weekday                         |
| `EEEEEE` | `Mo`               | `eeeeee`, `cccccc`                            | two-letter weekday                              |
| `e`      | `1`                | `c`, `ee`, `cc`                               | weekday number (Sunday = 0)                     |
| `a`      | `PM`               | `aa`, `aaa`, `aaaa`                           | AM/PM                                           |
| `h`      | `5`                |                                               | 12-hour clock (1-12)                            |
| `hh`     | `05`               |                                               | padded 12-hour clock                            |
| `H`      | `17`               |                                               | 24-hour clock (0-23)                            |
| `HH`     | `17`               |                                               | padded 24-hour clock                            |
| `K`      | `5`                |                                               | 12-hour clock from zero (0-11)                  |
| `KK`     | `05`               |                                               | padded 12-hour clock from zero                  |
| `k`      | `17`               |                                               | 24-hour clock from one (1-24, midnight is 24)   |
| `kk`     | `17`               |                                               | padded 24-hour clock from one                   |
| `m`      | `1`                |                                               | minute                                          |
| `mm`     | `01`               |                                               | padded minute                                   |
| `s`      | `0`                |                                               | second                                          |
| `ss`     | `00`               |                                               | padded second                                   |
| `S`      | `0`                |                                               | tenths of a second                              |
| `SS`     | `00`               |                                               | hundredths of a second                          |
| `SSS`    | `000`              |                                               | milliseconds, three digits                      |
| `SSSS`   | `0000`             |                                               | milliseconds, padded with a trailing zero       |
| `A`      | `61260000`         |                                               | elapsed milliseconds since the start of the day |
| `z`      | `America/New_York` | `v`, `zz`, `vv`, `zzz`, `vvv`, `zzzz`, `vvvv` | timezone name                                   |
| `Z`      | `-0400`            | `V`, `ZZ`, `VV`, `ZZZ`, `VVV`                 | UTC offset without colon                        |
| `ZZZZ`   | `-04:00`           | `VVVV`                                        | UTC offset with colon                           |
| `X`      | `1491253260`       |                                               | epoch in seconds, like moment                   |
| `x`      | `1491253260000`    |                                               | epoch in milliseconds, like moment              |
| `XX`     | `-0400`            |                                               | ISO offset without colon; `Z` for UTC           |
| `XXX`    | `-04:00`           |                                               | ISO offset with colon; `Z` for UTC              |
| `xx`     | `-0400`            |                                               | ISO offset without colon; `+0000` for UTC       |
| `xxx`    | `-04:00`           |                                               | ISO offset with colon; `+00:00` for UTC         |
| `O`      | `GMT-4`            |                                               | short GMT offset; `GMT` for UTC                 |
| `OOOO`   | `GMT-04:00`        |                                               | long GMT offset; `GMT` for UTC                  |

Combine tokens into a pattern, and quote literal text with single quotes.
Use `''` for a literal apostrophe, inside or outside quoted text.

- `s.unixFmt("yyyy.MM.dd h:mm a")` → _**2017.04.03 5:01 PM**_
- `s.unixFmt("yyyy.MMM.dd h:mm a")` → _**2017.Apr.03 5:01 PM**_
- `s.unixFmt("yyyy-MM-dd'T'HH:mm:ss ZZZZ")` → _**2017-04-03T17:01:00 -04:00**_
- `s.unixFmt("h 'hours' a")` → _**5 hours PM**_
- `s.unixFmt("''")` → _**'**_
- `s.unixFmt("h 'o''clock' a")` → _**5 o'clock PM**_

### Other helpers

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

<br/>
<br/>

## Comparisons

These unix-style templating-shorthands are not as stable as one would hope, and they vary considerably between implementations. Spacetime has tried to make sensible decisions here, but we list-out any potential conflicts here, as help:

### Coming from moment

`unixFmt` follows the Unicode pattern letters, which moment only loosely resembles.
These letters are the same in both: `YYYY`, `YY`, `MM`, `MMM`, `MMMM`, `H`, `h`, `m`, `s`,
`S`, `SSS`, `k`, `e`, `Q`, `w`, `W`, `X`, `x`, `ZZ`. These differ, and will not warn:

| moment              | means in moment         | means in spacetime                                  | use instead                    |
| ------------------- | ----------------------- | --------------------------------------------------- | ------------------------------ |
| `D`, `DD`           | day of month            | day of year                                         | `d`, `dd`                      |
| `d`                 | weekday number          | day of month                                        | `e`                            |
| `dd`, `ddd`, `dddd` | weekday name            | `dd` is the padded date; the others print literally | `EEEEEE`, `EEE`, `EEEE`        |
| `Do`                | ordinal date, `3rd`     | not supported                                       | `s.format('{date-ordinal}')`   |
| `E`                 | ISO weekday number, 1-7 | short weekday name                                  | `e` (0-6, Sunday first)        |
| `a`                 | `pm`                    | `PM`                                                | `s.format('{ampm}')`           |
| `A`                 | `PM`                    | milliseconds since midnight                         | `a`                            |
| `Z`                 | `-04:00`                | `-0400`                                             | `ZZZZ` or `XXX`                |
| `z`, `zz`           | abbreviation, `EDT`     | IANA name                                           | `s.format('{timezone-short}')` |
| `GGGG`              | ISO week-year           | era name, `Anno Domini`                             | not supported                  |
| `gggg`              | locale week-year        | prints literally                                    | not supported                  |
| `L`, `LL`, `LT`     | localized date presets  | `L` is the month number, like `M`                   | `s.format('nice')` and friends |

### Coming from date-fns

date-fns uses the Unicode letters too, so most patterns work unchanged: `G`, `y`, `Q`,
`q`, `M`, `L`, `w`, `d`, `D`, `E`, `a`, `h`, `H`, `K`, `k`, `m`, `s`, `S`, `SSS`, `O`.
These differ, and will not warn:

| date-fns       | means in date-fns                            | means in spacetime      | use instead                    |
| -------------- | -------------------------------------------- | ----------------------- | ------------------------------ |
| `X`            | ISO offset, `-04`, `Z` for UTC               | epoch in seconds        | `XX` or `XXX`                  |
| `x`            | ISO offset, `-04`                            | epoch in milliseconds   | `xx` or `xxx`                  |
| `t`            | epoch in seconds                             | prints literally        | `X`                            |
| `T`            | epoch in milliseconds                        | prints literally        | `x`                            |
| `I`, `II`      | ISO week                                     | prints literally        | `W`, `WW`                      |
| `i`            | ISO weekday number, 1-7                      | prints literally        | `e` (0-6, Sunday first)        |
| `e`, `c`       | local weekday number, 1-7                    | 0-6, Sunday first       | subtract one                   |
| `R`            | ISO week-year                                | prints literally        | not supported                  |
| `Y`            | local week-year                              | calendar year, like `y` | not supported                  |
| `u`            | extended year                                | prints literally        | `y`                            |
| `do`, `Mo`     | ordinals, `3rd`, `4th`                       | `3o`, `4o`              | `s.format('{date-ordinal}')`   |
| `aaa`, `aaaa`  | `pm`, `p.m.`                                 | `PM`                    | `s.format('{ampm}')`           |
| `b`, `B`       | day periods, `noon`, `in the afternoon`      | prints literally        | `a`                            |
| `P`, `p`, `Pp` | localized date and time presets              | prints literally        | `s.format('nice')` and friends |
| `z`, `zzzz`    | abbreviation, `EDT`, long name (date-fns-tz) | IANA name               | `s.format('{timezone-short}')` |

### Coming from Luxon

Luxon has its own letters, closer to Unicode than moment. These are the same in both:
`y`, `yy`, `M`, `L`, `MMM`, `MMMM`, `d`, `dd`, `h`, `H`, `m`, `s`, `SSS`, `a`, `q`, `W`,
`WW`, `X`, `x`, `z`, `ZZZ`, `G`. These differ, and will not warn:

| Luxon                    | means in Luxon                       | means in spacetime                                                 | use instead                            |
| ------------------------ | ------------------------------------ | ------------------------------------------------------------------ | -------------------------------------- |
| `S`                      | milliseconds, unpadded               | tenths of a second                                                 | `SSS`                                  |
| `u`, `uu`, `uuu`         | fractional seconds                   | prints literally                                                   | `SSS`, `SS`, `S`                       |
| `E`, `c`                 | weekday number, 1-7, Monday first    | `E` is the short name; `c` is 0-6, Sunday first                    | `e`                                    |
| `o`, `ooo`               | day of year                          | prints literally                                                   | `D`, `DDD`                             |
| `n`, `nn`                | local week                           | prints literally                                                   | `w`, `ww`                              |
| `kk`, `kkkk`             | ISO week-year                        | `kk` is the padded 24-hour clock from one; `kkkk` prints literally | not supported                          |
| `ii`                     | local week-year                      | prints literally                                                   | not supported                          |
| `Z`                      | narrow offset, `-4`                  | `-0400`                                                            | `O` for `GMT-4`                        |
| `ZZ`                     | `-04:00`                             | `-0400`                                                            | `ZZZZ` or `XXX`                        |
| `ZZZZ`                   | abbreviation, `EDT`                  | `-04:00`                                                           | `s.format('{timezone-short}')`         |
| `ZZZZZ`                  | long zone name                       | prints literally                                                   | not supported                          |
| `GG`, `GGGGG`            | `Anno Domini`, `A`                   | `GG` is `AD`; `GGGGG` prints literally                             | `GGGG` for the full name               |
| `D`, `DD`, `DDD`, `DDDD` | localized date presets               | day of year                                                        | `s.format('nice')` and friends         |
| `t`, `T`, `f`, `F`       | localized time and date-time presets | prints literally                                                   | `s.format('time')`, `s.format('nice')` |
