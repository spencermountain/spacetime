This project follows semVer, where:

- **[major]** is an API change / result-format change
- **[minor]** is a data change, or API addition
- **[patch]** is a bugfix

<!--
### 17.20.1 [Unreleased]

-->

### 7.20.1 [Dec 2026]

- **[fix]** - potential inf-loop via fractional inputs [GHSA-hcw4-648f-j8cm](https://github.com/spencermountain/spacetime/security/advisories/GHSA-hcw4-648f-j8cm)
- **[fix]** - DST edge-cases:
  - **[fix]** - skipped-midnight days in `.every()`, `.hour()`, `.endOf('week')` #550 #555 #569
  - **[fix]** - `.add()` landing on a skipped hour, `.since()` over a repeated hour #571 #568
  - **[fix]** - parsing afternoon times on the spring-forward day #573
- **[fix]** - input string-parsing:
  - **[fix]** - offsets after a space, Intl-style `at` and `p.m.`, `.ics` dates without separators #556 #557 #565
  - **[fix]** - `14th of March`, two-digit years beside a text month, `6/28/2019 5pm` #559 #558 #560
  - **[fix]** - capitalised i18n day/month names,
- **[fix]** - setters:
  - **[fix]** - `.time('5 p.m.')`, `.season('Winter')`, `.month('3')` #566 #567 #570
  - **[fix]** - `.week(n, dir)` lands on the start of the asked week #554
- **[new]** - units:
  - **[new]** - `millennium` in `.startOf()`/`.endOf()`/`.isSame()` #564
  - **[new]** - `millennium`, `fortnight`, `quarterHour` in `.diff()`, `quarterHour` in `.isSame()` #551 #553
- **[fix]** - `.every('wednesday')` finds the weekday #562
- **[fix]** - `.diff()` across timezones uses the receiver's timezone #572
- **[fix]** - `utc/gmt±N` zones in Temporal #552
- **[change]** - support internally-created years up to 9999 #561 #574

### 7.20.0 [Dec 2026]

- **[fix]** - bugfixes:
  - **[fix]** - week-orientation issues #535 #538 #539
  - **[fix]** - DST-movement issues #533 #534 #536 #540
  - **[fix]** - temporal-api symmetry #537

- **[change]** - week calculations:
  - **[change]** - `.week()` is now strictly ISO-8601
  - **[new]** - `.usWeek()` getter/setter - Sunday-start weeks, week 1 contains Jan 1st, like moment's `w`
  - **[change]** - `.week(n)` and `.usWeek(n)` setters now click to midnight, like `.quarter(n)` and Temporal
  - **[new]** - `.weekYear()` and `.usWeekYear()` getters/setters for `2020-W53` style output

- **[new]** - formatting:
  - **[new]** - formats `iso-week-year`, `us-week-year`, `iso-week-date`
  - **[new]** - formats `iso-week`, `iso-week-pad`, `week`, `week-pad`, `us-week`, `us-week-pad`, `time-24-pad`
  - **[new]** - unixFmt `R`/`RRRR`/`kkkk` and `gg`/`gggg`/`ii` week-years
  - **[new]** - unixFmt `t` time presets from Luxon, `u` extended year, and an `o` ordinal suffix after any number, so `do` is `3rd` and `Do` is `93rd`
  - **[new]** - unixFmt `W`/`WW` for week, `X`/`x` for epoch,
  - **[new]** - unixFmt `XX`/`XXX`/`xx`/`xxx` for offsets, `O`/`OOOO` for GMT offsets
  - **[new]** - `ddd`/`dddd` and `N` from moment,
  - **[new]** - `I`, `i`, `b`/`B` day periods and `P`/`p` presets from date-fns,
  - **[new]** - `n` and `f`/`F` presets from Luxon,
  - **[new]** - `GGGGG`/`QQQQQ`/`aaaaa`, and <=9 `S`
  - **[new]** - `.format()` warns on an unknown token when created with `{ silent: false }`
  - **[change]** - unixFmt `QQQ`/`QQQQ` print `Q2`/`2nd quarter` instead of `2`; new `MMMMM` and `EEEEEE` widths

- **[new]** - parsing support:
  - **[new]** - dates like `2017-W14-1`, `2017W141`, or `2017-W14`
  - **[new]** - support `01/15/2025 15:44` format #548
  - **[change]** - support `Date.toUTCString()` inputs #547

### 7.19.0 [Nov 2026]

- **[fix]** - [30-some hardening fixes](https://github.com/spencermountain/spacetime/pulls?q=is%3Apr+state%3Aclosed+author%3AAschenbath) by Nash Aschenbath 💝
- **[change]** - support `{month:0}` as january #528
- **[change]** - unknown tz in { epoch, tz } now throws (used to warn)
- **[change]** - consistent behaviour in non-string input types w/ tz param
- **[fix]** - support week 53 #530
- **[fix]** - prevent inf-loop in set #517
- **[fix]** - unixFmt escaping and year-widths #506 #512 #498
- **[change]** - plugins/week-of-month calculation #526 #527
- **[update]** - dependencies

### 7.18.0 [Nov 2026]

- **[update]** - 2027 DST changes
  - [note] - `Havana` kept at −4hr, will support single-change between jan-nov
- **[change]** - #376 ambiguous offset input behaviour - see [docs/inputs](./docs/inputs.md#offsets-and-iana-inputs)
  - [change] - given timezone arguments are never dropped, even with inconsistent offsets
  - [fix] - iso offsets beside a bracketed timezone are no longer ignored - `'…16:20:00Z[America/Los_Angeles]'`
  - [change] - `.set(input, tz)` reads an input without an offset in the given timezone, like constructor
  - [new] - any whole-minute offset is a fixed-offset timezone, like `'+05:14'` - not only quarter-hours
- **[change]** - interpret `'Z'`, `'UTC'`, `'Zulu'`, and `'+00:00'` more consistently
  - [fix] - trailing Z → UTC (not Etc/GMT)
  - [new] - support `'Z'` as valid iana code
- **[change]** - non-standard offsets like `+05:17` are no longer ignored
- **[change]** - remove pretend fractional-hour iana codes like `Etc/GMT-5.5`
- **[change]** - support season decade and century in rounding methods
- **[change]** - add century, decade, and season `progress()` result
- **[change]** - use `'+00:00'` not `'-00:00'` in /temporal library
- **[change]** - trim zero milliseconds in iso-full, like temporal does
- **[new]** - #344 `.ceil(unit)` and `.floor(unit)` methods
- **[new]** - support single dst-change years _'->11/07:01'_
- **[new]** - `.ceil()` and `.floor()` methods - like `.nearest()`, they don't move a date already on a boundary
- **[new]** - `season`, `decade` and `century` units in `.nearest()`, `.diff()` and `.isSame()`
- **[new]** - `decade` and `century` in `.progress()`
- **[fix]** - fractional arithmetic fixes:
  - [fix] - 12:10 + 0.001 day = 12:11:26.400
  - [fix] - 2020-03-08 + 0.9999 day = 1 day
  - [fix] - +- 0.5 week = 3.5 days
- **[fix]** - #491 set minutes on fractional tzs (thanks bardrop)
- **[fix]** - #490 #492 #496 #480 unixFmt dropped values
- **[fix]** - month diff overcounting after a clamped leap-day _(feb 29 2032 -> apr 29 2034)_
- **[fix]** - `.progress(unit)` return type is a number
- **[fix]** - #495 `dd/mm/yyyy` fmt
- **[fix]** - #493 comma-based fractional iso seconds
- **[fix]** - #489 better add 'season' support
- **[fix]** - #487 off-by-1 DST in startOf('day')
- **[fix]** - decimal-rounding issues in isos
- **[fix]** - typescript issues
- **[update]** - dependencies

notes:
an explicit timezone is now always kept - even if the input has incompatible offsets:

```js
// mixing -2hr offset with -8hr timezone
spacetime('2024-01-01T16:20:00-02:00', 'America/Los_Angeles')
// before: 4:20pm, Etc/GMT+2  (tz ignored)
// now:    10:20am, America/Los_Angeles  (same moment)

// mixing 'Z' with a explicit timezone
spacetime('2024-01-01T16:20:00Z', 'America/Los_Angeles')
// before: 4:20pm, UTC  (tz ignored)
// now:    8:20am, America/Los_Angeles  (same moment)

// mixing 2 iana inputs
spacetime('2024-01-01T16:20:00[America/New_York]', 'America/Los_Angeles')
// before: 4:20pm, America/New_York  (tz ignored)
// now:    1:20pm, America/Los_Angeles  (same moment)

// same behaviour for .set():
const s = spacetime('2024-06-01T09:00:00', 'America/Los_Angeles')
s.set('2024-01-01T22:00:00', 'Asia/Tokyo')
// before: Jan 2 3:00pm, Asia/Tokyo  (read as 10pm LA, then converted)
// now:    Jan 1 10:00pm, Asia/Tokyo  (read on Tokyo's clock)
```

see [docs/inputs](./docs/inputs.md#offsets-and-iana-inputs) and #376 for details

non-standard offsets like `+05:17` are now supported:

```js
spacetime('2024-01-01T16:20:00+05:17')
// before: 4:20pm Local-time  (21:20 UTC — offset silently ignored)
// now:    4:20pm, +5.23hrs time  (11:03 UTC — the correct moment)

spacetime('2024-01-01T16:20:00+05:14') // 4:20pm, +05:14
spacetime('2024-01-01T16:20:00+05:30') // 4:20pm, +05:30  (was Etc/GMT-5.5)
spacetime('2024-01-01T16:20:00+05:00') // 4:20pm, Etc/GMT-5  (unchanged)
```

### 7.17.1 [Nov 2026]

- **[fix]** - #479 year-arithmetic on leap
- **[fix]** - #480 issue with clamped diffs
- **[fix]** - #482 startOf('day') on DST change days
- **[fix]** - #481 .startOf('season') issue (thanks Wei-Lun!)
- **[fix]** - minimist dep vuln
- **[fix]** - brittle tests on particular days
- **[update]** - tzdbVersion 2026f
- **[change]** - #477 remove DST change from edmonton,vancouver,yellowknife,winnipeg,rainy_river,inuvik
- **[change]** - remove DST change from havana
- **[change]** - remove DST change from casablanca,el_aaiun
- **[change]** - use direct (more-frequent) tzdb source
- **[update]** - dependencies

### 7.17.0 [Oct 2026]

- **[change]** - #212 return proper titlecased IANA codes in `.whereIts()`
- **[change]** - better support for fractional arithmetic
- **[new]** - #350 export tzdb-version
- **[new]** - experimental `spacetime/temporal` wrapper
- **[fix]** - typescript types
- **[fix]** - more api edge-cases
- **[fix]** - Preserve invalidity across api changes
- **[change]** - Make invalid comparisons consistently return false
- **[fix]** - Prevent invalid dates hanging `.every()` iteration
- **[update]** - overdue improvements to `spacetime-geo` plugin
- **[update]** - dependencies

### 7.16.0 [Oct 2026]

- **[change]** - deprecated but exposed `.d` date now is in UTC - users can do `s.toNativeDate()`
- **[change]** - use UTC date methods internally to reduce bias of local computer
- **[fix]** - correct Chatham and NZ-CHAT transitions to 03:45 and 02:45
- **[fix]** - apply Lord Howe's half-hour DST shift to the Australia/LHI alias
- **[fix]** - hemispheres for 42 zones
- **[fix]** - preserve fractional timezone offsets, support UTC±14, and reject malformed offsets
- **[fix]** - point the North Dakota shortcut to Central time and resolve nested timezone city names
- **[change]** - reject malformed clock fields in date strings #450
- **[change]** - parse two-digit years including `12/30/19 12:22:08 PM` #179
- **[change]** - support `{silent: false}` for #451
- **[fix]** - midnight and noon issue in `.hour12('12am')` and `.hour12('12pm')`
- **[fix]** - preserve day-first parsing (`dmy`) through cloning, arithmetic, and chained setters
- **[fix]** - decade and century arithmetic, clamping leap days to the target year
- **[update]** - dependencies

### 7.15.0 [Sep 2026]

- **[fix]** - stale dst offsets #470 (thanks Sudarshan!)
- **[fix]** - update dst dates for nuuk, indiana, kentucky, scoresbysund, nuuk, troll, and north dakota
- **[change]** - compromised support for casablanca's 4-change year
- **[change]** - compromised support for permanent dst in edmonton, vancouver, yellowknife
- **[change]** - fixes to zonefile parser

### 7.14.0 [Sep 2026]

- **[new]** - support JavaScript's Date.toString() fmt as input #465
- **[change]** - clamp maximum .hour() to 0-23 #467
- **[update]** - edmonton and yellowknife DST hour
- **[update]** - dependencies

### 7.13.0 [Jun 2026]

- **[fix]** - typescript config issue
- **[fix]** - leap-year issue #461
- **[update]** - Chisinau + Vancouver dst hour
- **[new]** - static LLM docs
- **[update]** - dependencies

### 7.12.1 [May 2026]

- **[fix]** - regression for today param in object format
- **[change]** - add npm ignore-scripts=true
- **[update]** - github actions scripts
- **[update]** - dependencies

### 7.12.0 [Dec 2025]

- **[update]** - update zonefile to 2026 DST dates
- **[update]** - update dependencies

### 7.11.0 [Sep 2025]

- **[fix]** - millennium API typo (w/ backward compat)
- **[update]** - update CICD script
- **[update]** - Update Kazakhstan timezones to UTC+5
- **[update]** - add Coyhaique iana code
- **[update]** - nuuk and scoresbysund dst changes
- **[update]** - dependencies

### 7.10.0 [Apr 2025]

- **[fix]** - capitalization of "Etc/Utc" #446
- **[new]** - `.isoFull()` method
- **[new]** - `spacetime.fromEpochSeconds()` method #444
- **[fix]** - getter form of `.epochSeconds()`
- **[update]** - dependencies

### 7.9.0 [Apr 2025]

- **[new]** - `.format('sql')` #437
- **[new]** - `.epochSeconds()` #439
- **[fix]** - duplicate type for `.json()` #435
- **[update]** - plugin peerdepencies #440
- **[update]** - dependencies

### 7.8.0 [Mar 2025]

- **[fix]** - 2025 DST-change times for many zones \#431
- **[fix]** - more .week() issues from \#303
- **[new]** - initial support for Temporal's extended-iso RFC3339 fmt
- **[new]** - adds `.format('iso-full')` for Temporal support
- **[new]** - support hot-swap timezone via .timezone(tz) \#180
- **[new]** - add tz/offset info in `.json()` response
- **[new]** - support `.json(obj)` setter fn
- **[fix]** - proper capitalization of UTC in `.timezone()` response
- **[fix]** - typescript fixes \#432
- **[update]** - dependencies

### 7.7.0 [Dec 2024]

- **[fix]** - .week() issue \#303
- **[update]** - 2025 DST changes
- **[update]** - greenland Nuuk DST change \#420
- **[update]** - alias choibalsan to ulaanbaatar

### 7.6.2 [Oct 2024]

- **[fix]** - isEqual null on 1970-01-01 #417

### 7.6.1 [July 2024]

- **[new]** - add stepCount paramater to `.every()` #411
- **[fix]** - eslint update and fixes
- **[change]** - readme improvements #412
- **[update]** - minor DST hour changes
- **[update]** - github actions script
- **[update]** - dependencies

### 7.6.0 [Feb 2024]

- **[fix]** - leap-year string parse issue
- **[change]** - typescript export changes #408 #409 (thanks jecraig!)
- **[update]** - DST date changes for metlakatla, kiev, ciudad_juarez
- **[update]** - late DST date changes for gaza, hebron
- **[change]** - update github script
- **[update]** - deps

### 7.5.0 [Dec 2023]

- **[fix]** - offset in Africa/Cairo #404
- **[update]** - 2024 DST changes
- **[change]** - support i18n config in .since() #403

### 7.4.8 [Oct 2023]

- **[fix]** - fix for reversed-DST in `africa/casablanca` and `africa/el_aaiun` #400
- **[update]** - deps

### 7.4.7 [Aug 2023]

- **[fix]** - guard against non-IANA responses in Intl #397
- **[update]** - deps

### 7.4.6 [Aug 2023]

- **[change]** - add new dst for #395
- **[update]** - deps

### 7.4.5 [Jul 2023]

- **[fix]** - typescript node16 issue #393
- **[update]** - moroccan and palestinian dst dates
- **[update]** - africa/cairo is back on DST
- **[update]** - deps

### 7.4.4 [May 2023]

- **[fix]** - .week() results #387
- **[fix]** - .dayTime() results #388

### 7.4.3 [April 2023]

- **[fix]** - support leap-years in setting dayOfYear() #382

### 7.4.2 [Mar 2023]

- **[change]** - Iran off of dst #379
- **[change]** - mexico off of dst #378
- **[change]** - allow chaining of .i18() #372
- **[change]** - typescript update #373

### 7.4.1 [Jan 2023]

- **[update]** - add etc/unknown timezone for #367

### 7.4.0 [Dec 2022]

- **[update]** - 2023 DST changes for mexico
- **[update]** - 2023 DST changes for jordan
- **[update]** - 2023 DST changes for fiji
- **[update]** - missing seconds, quarters methods #360 #359
- **[new]** - {AMPM} uppercase fmt

### 7.3.0 [Dec 2022]

- **[update]** - 2023 DST changes
- **[fix]** - southern hemisphere december season #352
- **[fix]** - Yakutsk timezone

### 7.2.0 [Sep 2022]

- **[update]** - Kiev/Kyiv alias
- **[update]** - chile DST change
- **[fix]** - antarctic dst times
- update dependencies

### 7.1.4 [April 2022]

- **[fix]** - export .cjs format for plugins in es5
- **[fix]** - typescript fix #338
- **[fix]** - typescript fix #336
- update dependencies

### 7.1.3 [April 2022]

- **[fix]** - typescript fixes
- **[change]** - update asia/gaza and asia/hebron dst times
- update dependencies

### 7.1.2 [Feb 2022]

- **[fix]** - for asmara issue #328

### 7.1.1 [Feb 2022]

- **[new]** - support custom i18n strings for am/pm
- **[new]** - more alias support for deprecated iana codes
- **[fix]** - for silent/verbose mode
- update deps

### 7.1.0 [Jan 2022]

- **[change]** - rename cjs build to .cjs [#319](https://github.com/spencermountain/spacetime/issues/319)

### 7.0.2 [Jan 2022]

- **[fix]** - another esm build path #316

### 7.0.1 [Jan 2022]

- **[fix]** - esm build path

### 7.0.0 [Jan 2022]

- **[change]** - update to 2022 DST dates
- **[change]** - return 'Sep' instead of 'Sept' in format('month-short') and 'MMM' #304
- **[change]** - convert to ES-modules, + exports fields
- **[change]** - make .every() results inclusive of start
- **[change]** - alias old IANA codes to contemporary ones
- **[change]** - move cal plugin to repo spencermountain/scal
- **[new]** - add ISO duration to .since() results (thanks Adam)
- **[fix]** - iso-parsing issues #320
- **[fix]** - typescript issue #305
- **[fix]** - subtract months issue #312
- **[fix]** - unix 'yy' format issue #302
- **[change]** - return 'Etc/GMT' not 'Etc/GMT+0'
- **[change]** - update deps
- bump + republish plugins

### v6.16.4 [Nov 2021]

- **[fix]** - ISO fmt parsing #310
- **[update]** - gaza, hebron dst date change
- update deps

### v6.16.3 [Aug 2021]

- **[new]** - .daysInMonth() method (thanks m1212e!)
- **[change]** - replace deprecated timezone aliases (thanks Michael!)
- **[change]** - date/day naming inconsistency in add method (thanks Andy!)
- **[fix]** - typescript fixes (thanks Adam!)
- **[fix]** - many-year add issue #235
- **[fix]** - iso format year-padding for BC years
- update deps

### v6.16.2 [June 2021]

- **[fix]** - offset for `asia/baku` #292
- **[fix]** - date-parser for #291
- update deps

### v6.16.1 [May 2021]

- **[new]** - add millisecond pad #283
- update deps

### v6.16.0 [April 2021]

- **[change]** - improvements to date-sting parsers
- **[change]** - drop ie11 polyfills in min.js build
- **[change]** - minify and stop compiling esm build

### v6.15.2 [April 2021]

- **[fix]** - .add(n, 'weekend')
- update deps

### v6.15.1 [April 2021]

- **[fix]** - Fix pacific/chatham iana DST change time (thanks Michael!)
- update deps

### v6.15.0 [April 2021]

- **[fix]** - string parsing issue for tue/tues
- **[fix]** - .time('4:88') now has ceiling of 59m
- **[new]** - add goFwd params to all (appropriate) setter methods

### v6.14.0 [March 2021]

- **[change]** - add missing timezones from indiana and argentina
- **[change]** - set old timezones as aliases of newer ones
- **[new]** - add min, max methods
- **[change]** - comment-out tests that were failing in some timezones
- update deps, and documentation

### v6.13.0 [March 2021]

- **[change]** - support more alt day formats like `.day('mo')`
- **[change]** - allow `.week()` to return 53
- **[change]** - support swapped-parameters for `.each()`
- **[change]** - support swapped-parameters for `.isSame()`
- update deps

### v6.12.5 [Feb 2021]

- **[fix]** - add/minus by quarter issue

### v6.12.4 [Feb 2021]

- **[fix]** - typescript issue

### v6.12.3 [Feb 2021]

- **[fix]** - fix .every() >= issue
- **[fix]** - fix today-passthrough in some date formats
- **[change]** - use updated DST changes (171 changes)
- **[change]** - support explicit local-timezone (thanks Mitsunee)
- **[new]** - spacetime.timezones() method
- update deps

### v6.12.2 [Dec 2020]

- **[change]** - support i18n titlecase config (thanks Kayla)
- **[fix]** - endOf('season') issue
- **[fix]** - fix character escaping issue in unixFmt method #207
  update deps

### v6.12.1 [Dec 2020]

- **[new]** - support for '97 year format
- **[change]** - support `13h00` time format
- **[change]** - support `09.13.2013` and `13.09.2013` formats
- **[fix]** - `.add()` issue sometimes effecting quarter/season

### v6.12.0 [Dec 2020]

- **[new]** - support period-seperated short-iso format
- **[new]** - support fortnight in add/remove methods
- **[new]** - support 'tues' 'thurs' in day() method
- **[new]** - support '2002-06' truncated iso input

### v6.11.0 [Nov 2020]

- **[change]** - support 6-digit millisecond, and lowercase iso
- **[change]** - first week of year must start > dec 29th
- **[fix]** - typescript fixes
- update deps

### v6.10.1 [Nov 2020]

- **[fix]** - keep yukon dst changes (for now!) #243
- **[fix]** - support new-zealand time in '13h' format #242
- update deps

### v6.10.0 [Nov 2020]

- **[fix]** - support whitespace between time and am/pm (thanks Andy!)
- **[change]** - make empty array + obj equal to null inputs #240
- **[change]** - update timezones
- **[change]** - remove Yukon DST pre-emtively

### v6.9.0 [Nov 2020]

- **[fix]** - dst-change issues like #236
- **[fix]** - inc/dec year issue on exact nye millisecond
- **[change]** support parsing quarter-names as input - 'q2 2001'
- **[change]** support parsing season-names as input - 'fall 2001'

### v6.8.0 [Oct 2020]

- **[fix]** major DST issue #182 (thanks Boris!)

### v6.7.0 [Oct 2020]

- **[fix]** add missing timezones `America/Fort_Nelson`, `Asia/Qostanay`, and `America/Nuuk`
- **[fix]** comparison issue #231 effecting `.isSame()` and `.since()` accross different timezones

### v6.6.4

- **[fix]** 45m offset formatting issue
- update deps

### v6.6.3

- **[change]** support for 'today' param with null inputs
- **[change]** support for 'today' param with 'today/tonight' inputs
- **[change]** interpret empty-string input like null input (as 'now')
- **[fix]** typescript fixes (#220 #222)
-

### v6.6.2

- **[fix]** for formatting when the output is 0 😓
- **[fix]** for leap-day in `.date()` method
- update deps
- add github release/publish script

### v6.6.1

- **[fix]** typescript fix

### v6.6.0 [June 2020]

- **[change]** support `undefined` as input (like null)
- **[fix]** for missing defaults in object input
- **[fix]** major DST add/subtract bug #193

### v6.5.0

- support `options.today`
- update deps, minor zonefile update

### v6.4.1

- run mjs build through babel (#175)

## v6.4.0 [Jan 2020]

- add `.toLocalDate()`
- update zonefile to 2020
- add Famagusta and Yangon iana zones

## v6.3.0 [Nov 2019]

- add `.decade()`
- add `.century()`
- add `.millenium()`
- add `.json()` method
- remove dst for Brazil
- fix .week() counting logic
- change overflow error-amount for #166

## v6.2.1

- fix typescript types

## v6.2.0

- add config for `dmy` british date parsing
- support `18-feb-2019` format

## v6.1.0

- support for +14 timezones.

# v6.0.0 [Aug 2019]

- remove 'informal' timezone parsing (like `.goto('south africa')`)
- remove 'display' info from `.timezone()` like 'EST' (move to [spacetime-informal](https://github.com/spencermountain/spacetime-informal/))
- throw error on an invalid timezone #150
- optimize `.week()` method

---

### 5.9.0

- add support for changing start/end of the week
- allow more flexible `.i18n()` inputs

### 5.8.0

- faster diff for large-number of months
- more support for esoteric iso formats
- add format('iso-month')
- change fallback behaviour for set failure edge-cases

### 5.7.0

- avoid setting dates/months/hours past maximums and minimums
- `.hour(24)` now changes date to tomorrow
- faster diffs for large (decade-long) ranges
- **[big]** fix awkward diff/since issues ('dec 25->jan 5' should be 0 years)

### 5.6.0

- support typescript types by Jacob Craig
- use given timezone when given a spacetime object as an input
- adds `.every(unit, to)` method
- set UTC as default fallback timezone

### 5.4.0

- support more time input formats
- fixes offset input issue [#103](https://github.com/spencermountain/spacetime/issues/103)

### 5.3.0

- added more iana timezones
- fixed zero-padding in iso offsets
- support half hour offsets in iso formats

### 5.2.0

- `next()` and `last()` methods
- support for century and decades
- full-api tests and docs

### 5.1.0

- titlecase short-forms of months, days in `.format()`
- support implicit date in `nov 2019`
- support `tues March 5th 2018` inputs
- pretty-dramatic speed optimizations (~50%)

# v5.0.0 🚨 -breaking

- 🚨 all methods now immutable by default.🚨
  -- existing code will now need to be `s = s.add(1,'day')`
  --- (instead of `s.add(1,'day')`)
- move unix-formating out of `.format()` into `.unixFmt()`
- support new `{hour} oclock`-style format templates
- change default `.format()` response to **yyyy-mm-dd**
- uppercase month and day names in `.dayName()`
- support city-names, `EST`, `PDT`, etc as input
- set default `silent: true` to avoid unwanted logging

---

### v4.5.0

- update a few TZ offsets in mostly eastern-Russia
- updates to 2019 Palestinian dst dates
- fixes for missing immutable setter methods

### v4.4.0

- **big** - swap interpretation of ISO date offsets `-0500 → +5 offset` [#61](https://github.com/spencermountain/spacetime/issues/61)

### v4.3.0

- assume current year with input `spacetime('July 5th')`
- do larger `.diff()` operations (gt 1yr) in fast-mode
- support BC formatting of input and in `s.format('year')`
- bug fix for iso-format hour-offsets (#58)

### v4.2.2

- adds `.extend()` method for authoring plugins

## v4.2.0

- fix dayOfYear regression on 31st days
- support space in ISO-186 format
- update deps, use babel-env

## v4.1.0

- fix 'February 30th' regression
- remove denormalized `.valid` boolean on Spacetime class

## v4.0.1

- support `.from()` and `.fromNow()` methods

### v4.0.0

- `format(iso)` now uses `.` for millisecond separator: `2016-11-04T09:00:59.122Z`
- adds `.since()` method to calculate a human-readable diff
- support string/number input to `.diff()`
- support ordinal inputs, like `June 5th 2018`
- isAwake() method
- alias for .plus() .minus() methods
- `.diff()` without a unit does a couple units together
- update zonefile to proper dst-flip time

---

### v3.2.0

- update zonefile to 2018 dst dates

### v3.1.0

- dramatic speedup by optimizing walkTo method

## v3.0.1

- fallback to UTC, instead of PST if no `Intl` is present
- support passing-in offsets as ISO_8601 date-strings
- add epoch-seconds warning msg
- allow getting/setting new timezones

---

## v2.1.0

- support unix/unicode time-formating basic-level
- add `.era()` get/set method
- found 6 or 7 wrong offsets

## v2.0.0

- fix major [southern-hemisphere issue](https://github.com/spencermountain/spacetime/issues/27)
- re-structure `d.timezone()` response
- add `.hemisphere()` method
- use proper short-day forms

---

## v1.3.2

- fix for inf-loop regression on DST-switch

## v1.3.1

- adds `spacetime.i18n()` method
- adds `spacetime.nearest()` method
- support for `"quarterHour"` units - '4:15, 4:30, 4:45, 5:00' etc

## v1.3.0

- adds `spacetime.whereIts()` method
- actually implement 😓 season by hemisphere

## v1.2.0

- adds isBetween() method

# v1.0.0 :rocket:
