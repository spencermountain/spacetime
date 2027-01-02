import { parseYear } from './formats/_parsers.ts'

// '14-Mar-21' or 'Mar 14, 21', maybe with a time after it
const shortYear = /^([\s,]*(?:[0-9]{1,2}[-/., ]+[\p{L}\p{M}]+|[\p{L}\p{M}]+[-/., ]+[0-9]{1,2})[-/., ]+)([0-9]{2})(?=,? +[0-9]|\s*$)/iu

//little cleanup..
const normalize = function (str: string): string {
  // remove all day-names
  str = str.replace(/\b(mon|tues?|wed|wednes|thur?s?|fri|sat|satur|sun)(day)?\b\.?/i, '')
  //remove ordinal ending
  str = str.replace(/(?:\bthe )?([0-9]{1,2})(?:th|rd|st|nd)(?: of\b)?/i, '$1') // 'the 14th of March' → '14 March'
  // ISO 8601 allows a comma before the fraction of a second - '10:30:15,5'
  str = str.replace(/([0-9]{1,2}:[0-9]{2}:[0-9]{2}),([0-9])/g, '$1.$2')
  // spell-out a two-digit year, so it is not read as an hour
  str = str.replace(shortYear, (_, date, year) => date + parseYear(year))
  str = str.replace(/,/g, '')
  // any kind of space - Java and iOS put a narrow one before 'PM'
  str = str.replace(/\s+/g, ' ').trim()
  // 'March 14 2021 at 3:09 p.m.', like Intl prints them
  str = str.replace(/ at (?=[0-9]{1,2}(?::| ?[ap]\.?m))/i, ' ')
  str = str.replace(/([0-9] ?[ap])\.m\.?(?= |$)/i, '$1m')
  // 'Sept. 14'
  str = str.replace(/(?<![\p{L}\p{M}])([\p{L}\p{M}]{3,})\. /u, '$1 ')
  return str
}

export default normalize
