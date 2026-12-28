export type TimeUnit =
  | 'millisecond'
  | 'second'
  | 'minute'
  | 'min'
  | 'mins'
  | 'quarterHour'
  | 'quarterhour'
  | 'quarter-hour'
  | 'hour'
  | 'day'
  | 'week'
  | 'month'
  | 'quarter'
  | 'season'
  | 'year'
  | 'decade'
  | 'century'
  | 'millennium'
  | 'date'
  | 'weekend'
  | 'fortnight'
  | 'milliseconds' //plural forms
  | 'seconds'
  | 'minutes'
  | 'quarterHours'
  | 'hours'
  | 'days'
  | 'weeks'
  | 'fortnights'
  | 'months'
  | 'quarters'
  | 'seasons'
  | 'years'
  | 'decades'
  | 'centuries'
  | 'millenniums'
  | 'dates'

export type Format =
  | 'day'
  | 'day-short'
  | 'day-number'
  | 'day-ordinal'
  | 'day-pad'
  | 'date'
  | 'date-ordinal'
  | 'date-pad'
  | 'month'
  | 'month-short'
  | 'month-number'
  | 'month-ordinal'
  | 'month-pad'
  | 'iso-month'
  | 'year'
  | 'year-short'
  | 'iso-year'
  | 'time'
  | 'time-24'
  | 'time-24-pad'
  | 'hour'
  | 'hour-pad'
  | 'hour-24'
  | 'hour-24-pad'
  | 'minute'
  | 'minute-pad'
  | 'second'
  | 'second-pad'
  | 'millisecond'
  | 'millisecond-pad'
  | 'ampm'
  | 'AMPM'
  | 'quarter'
  | 'season'
  | 'era'
  | 'timezone'
  | 'timezone-short'
  | 'offset'
  | 'numeric'
  | 'numeric-us'
  | 'numeric-uk'
  | 'mm/dd'
  | 'iso'
  | 'json'
  | 'iso-short'
  | 'iso-utc'
  | 'iso-full'
  | 'iso-week'
  | 'iso-week-pad'
  | 'week'
  | 'week-pad'
  | 'us-week'
  | 'us-week-pad'
  | 'iso-week-year'
  | 'us-week-year'
  | 'iso-week-date'
  | 'week-year'
  | 'week-date'
  | 'sql'
  | 'nice'
  | 'nice-24'
  | 'nice-year'
  | 'nice-day'
  | 'nice-full'
  | 'nice-full-24'
  | string

export interface I18nOptions {
  /** Alternatives to Monday, Tuesday..*/
  days?: {
    short?: string[]
    long?: string[]
  }
  /** Alternatives to Jan, Feb..*/
  months?: {
    short?: string[]
    long?: string[]
  }
  /** Alternatives to am, pm*/
  ampm?: {
    am: string
    pm: string
  }
  /** Default dayname formatting */
  useTitleCase?: boolean
  /** Alternatives to the words used by .since(), eg 'past', 'future', 'in 2 days', '2 days ago' */
  distance?: {
    past?: string
    future?: string
    present?: string
    now?: string
    almost?: string
    over?: string
    /** eg. (value) => `${value} ago` */
    pastDistance?: (value: string) => string
    /** eg. (value) => `in ${value}` */
    futureDistance?: (value: string) => string
  }
  /** Alternatives to the unit names used by .since(), eg 'second', 'seconds', 'minute'.. */
  units?: {
    second?: string
    seconds?: string
    minute?: string
    minutes?: string
    hour?: string
    hours?: string
    day?: string
    days?: string
    month?: string
    months?: string
    year?: string
    years?: string
  }
}
