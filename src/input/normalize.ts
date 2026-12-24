//little cleanup..
const normalize = function (str: string): string {
  // remove all day-names
  str = str.replace(/\b(mon|tues?|wed|wednes|thur?s?|fri|sat|satur|sun)(day)?\b\.?/i, '')
  //remove ordinal ending
  str = str.replace(/([0-9])(th|rd|st|nd)/, '$1')
  // ISO 8601 allows a comma before the fraction of a second - '10:30:15,5'
  str = str.replace(/([0-9]{1,2}:[0-9]{2}:[0-9]{2}),([0-9])/g, '$1.$2')
  str = str.replace(/,/g, '')
  // any kind of space - Java and iOS put a narrow one before 'PM'
  str = str.replace(/\s+/g, ' ').trim()
  // 'March 14 2021 at 3:09 p.m.', like Intl prints them
  str = str.replace(/ at (?=[0-9]{1,2}(?::| ?[ap]\.?m))/i, ' ')
  str = str.replace(/([0-9] ?[ap])\.m\.?(?= |$)/i, '$1m')
  // 'Sept. 14'
  str = str.replace(/\b([a-z]{3,})\. /i, '$1 ')
  return str
}

export default normalize
