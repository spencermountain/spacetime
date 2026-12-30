import test from 'tape'
import timekeeper from 'timekeeper'
import spacetime from '../_lib/index.ts'

// Pin the rules, so these dates stay on the changes when the bundled data moves.
const pinRules = (t: test.Test) => {
  const s = spacetime(null, 'UTC')
  const original = s.timezones
  s.timezones = {
    ...original,
    'america/new_york': { ...original['america/new_york'], dst: '03/14:02->11/07:02' },
    'australia/lord_howe': { ...original['australia/lord_howe'], dst: '04/04:02->10/03:02' },
    'antarctica/troll': { ...original['antarctica/troll'], dst: '03/28:01->10/31:03' }
  }
  t.teardown(() => {
    s.timezones = original
    timekeeper.reset()
  })
}

// run it at every hour of the day, and list the different results
const allDay = (fn: () => string): string[] => {
  const found = new Set<string>()
  for (let hour = 0; hour < 24; hour += 1) {
    timekeeper.freeze(new Date(Date.UTC(2027, 5, 15, hour, 40)))
    found.add(fn())
  }
  return [...found]
}

test('a repeated hour is the first one, whatever the time is now', (t) => {
  pinRules(t)
  const tz = 'America/New_York'
  const want = ['2027-11-07T01:30:00.000-04:00']
  const fields = { year: 2027, month: 10, date: 7, hour: 1, minute: 30, second: 0, millisecond: 0 }
  t.deepEqual(allDay(() => spacetime('2027-11-07T01:30:00', tz).iso()), want, 'iso string')
  t.deepEqual(allDay(() => spacetime('Nov 7 2027 1:30am', tz).iso()), want, 'text string')
  t.deepEqual(allDay(() => spacetime([2027, 10, 7, 1, 30], tz).iso()), want, 'array')
  t.deepEqual(allDay(() => spacetime(fields, tz).iso()), want, 'object')
  t.deepEqual(allDay(() => spacetime('2027-11-07T01:30:00', 'UTC').timezone(tz).iso()), want, 'timezone setter')

  const second = '2027-11-07T01:30:00.000-05:00'
  t.deepEqual(allDay(() => spacetime(second, tz).iso()), [second], 'an offset still picks the second one')
  t.end()
})

test('half-hour and two-hour changes do not depend on the time now', (t) => {
  pinRules(t)
  const read = (str: string, tz: string) => allDay(() => spacetime(str, tz).iso())
  t.deepEqual(read('2027-04-04T01:45:00', 'Australia/Lord_Howe'), ['2027-04-04T01:45:00.000+11:00'], 'repeated half-hour')
  // the clocks go from 2:00 to 2:30
  t.deepEqual(read('2027-10-03T02:30:00', 'Australia/Lord_Howe'), ['2027-10-03T02:30:00.000+11:00'], 'end of the gap')
  // the clocks go from 1:00 to 3:00
  t.deepEqual(read('2027-03-28T00:30:00', 'Antarctica/Troll'), ['2027-03-28T00:30:00.000Z'], 'before a two-hour gap')
  t.deepEqual(read('2027-03-28T23:30:00', 'Antarctica/Troll'), ['2027-03-28T23:30:00.000+02:00'], 'after a two-hour gap')
  t.end()
})

test('object inputs keep the current time in the fields they leave out', (t) => {
  t.teardown(() => timekeeper.reset())
  timekeeper.freeze(new Date('2027-06-15T14:37:22.120Z'))
  t.equal(spacetime({ year: 2027, month: 1, date: 3 }, 'UTC').iso(), '2027-02-03T14:37:22.120Z', 'no clock')
  t.equal(spacetime({ year: 2027, month: 1, date: 3, hour: 5 }, 'UTC').iso(), '2027-02-03T05:37:22.120Z', 'only the hour')
  t.equal(spacetime({ year: 2027, month: 1, date: 3, minute: 5 }, 'UTC').iso(), '2027-02-03T14:05:22.120Z', 'only the minute')
  t.equal(spacetime([2027, 1, 3, 14, 90], 'UTC').iso(), '2027-02-03T15:30:00.000Z', 'minutes can roll over')
  t.end()
})
