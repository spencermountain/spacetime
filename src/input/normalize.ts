import { parseYear } from './formats/_parsers.ts'

// '14-Mar-21' or 'Mar 14, 21', maybe with a time after it
const shortYear = /^([\s,]*(?:[0-9]{1,2}[-/., ]+[a-z]+|[a-z]+[-/., ]+[0-9]{1,2})[-/., ]+)([0-9]{2})(?=,? +[0-9]|\s*$)/i

//little cleanup..
const normalize = function (str: string): string {
  // remove all day-names
  str = str.replace(/\b(mon|tues?|wed|wednes|thur?s?|fri|sat|satur|sun)(day)?\b/i, '')
  //remove ordinal ending
  str = str.replace(/(?:\bthe )?([0-9]{1,2})(?:th|rd|st|nd)(?: of\b)?/i, '$1') // 'the 14th of March' → '14 March'
  // ISO 8601 allows a comma before the fraction of a second - '10:30:15,5'
  str = str.replace(/([0-9]{1,2}:[0-9]{2}:[0-9]{2}),([0-9])/g, '$1.$2')
  // spell-out a two-digit year, so it is not read as an hour
  str = str.replace(shortYear, (_, date, year) => date + parseYear(year))
  str = str.replace(/,/g, '')
  str = str.replace(/ +/g, ' ').trim()
  return str
}

export default normalize
