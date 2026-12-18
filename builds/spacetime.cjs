/* spencermountain/spacetime 7.19.0 Apache-2.0 */
'use strict';

const isLeapYear = (year) => year % 4 === 0 && year % 100 !== 0 || year % 400 === 0;
const isObject = (input) => Object.prototype.toString.call(input) === "[object Object]";
const isBoolean = (input) => Object.prototype.toString.call(input) === "[object Boolean]";
const isDate = (d) => Object.prototype.toString.call(d) === "[object Date]" && !isNaN(d.valueOf());
const zeroPad = (num, len = 2) => {
  const pad = "0";
  const str = num + "";
  return str.length >= len ? str : new Array(len - str.length + 1).join(pad) + str;
};
const titleCase$1 = (str) => {
  if (!str) {
    return "";
  }
  return str[0].toUpperCase() + str.slice(1);
};
const ordinal = (i) => {
  const j = i % 10;
  const k = i % 100;
  if (j === 1 && k !== 11) {
    return i + "st";
  }
  if (j === 2 && k !== 12) {
    return i + "nd";
  }
  if (j === 3 && k !== 13) {
    return i + "rd";
  }
  return i + "th";
};
const toCardinal = (input) => {
  let str = String(input);
  str = str.replace(/([0-9])(st|nd|rd|th)$/i, "$1");
  return parseInt(str, 10);
};
const normalize$2 = (str = "") => {
  str = str.toLowerCase().trim();
  str = str.replace(/ies$/, "y");
  str = str.replace(/s$/, "");
  str = str.replace(/-/g, "");
  if (str === "day" || str === "days") {
    return "date";
  }
  if (str === "min" || str === "mins") {
    return "minute";
  }
  return str;
};
const getEpoch = (tmp) => {
  if (typeof tmp === "number") {
    return tmp;
  }
  if (isDate(tmp)) {
    return tmp.getTime();
  }
  if (tmp.epoch || tmp.epoch === 0) {
    return tmp.epoch;
  }
  return null;
};
const beADate = (d, s) => {
  if (d instanceof Object && "epoch" in d && typeof d.clone === "function") {
    return d;
  }
  return d == null ? s.clone().set() : s.clone().set(d);
};
const unitKeys = ["year", "month", "date", "hour", "minute", "second", "millisecond"];
const isUnitKey = (k) => unitKeys.includes(k);
const getUnit = (s, unit) => s[unit].call(s);
const setUnit = (s, unit, value) => s[unit].call(s, value);
const formatTimezone = (offset, delimiter = "") => {
  const total = Math.round(Math.abs(offset) * 60);
  const sign = offset > 0 || total === 0 ? "+" : "-";
  const hours = zeroPad(Math.trunc(total / 60));
  const minutes = zeroPad(total % 60);
  return `${sign}${hours}${delimiter}${minutes}`;
};

const warn$1 = (s, message) => {
  if (s.silent === false) {
    console.warn(`Warn: ${message}`);
  }
};
const isoCalendar = (s, value) => {
  if (value.calendarId !== "iso8601") {
    warn$1(s, `Temporal calendar "${value.calendarId}" converted to iso8601`);
    return value.withCalendar("iso8601");
  }
  return value;
};
const incomplete = (input, T) => input instanceof T.PlainTime || input instanceof T.PlainYearMonth || input instanceof T.PlainMonthDay || input instanceof T.Duration;

const getTemporal = () => typeof globalThis === "undefined" ? void 0 : globalThis.Temporal;
const temporalZone = (s) => {
  const zone = s.timezone();
  return /^etc\/gmt[+-]/.test(s.tz) ? formatTimezone(zone.current.offset, ":") : zone.name;
};
const inputTimezone = (input) => {
  const T = getTemporal();
  return T && input instanceof T.ZonedDateTime ? input.timeZoneId : void 0;
};
const parseTemporal = (s, input) => {
  const T = getTemporal();
  if (!T) {
    return null;
  }
  if (input instanceof T.ZonedDateTime || input instanceof T.Instant) {
    const value = input instanceof T.ZonedDateTime ? isoCalendar(s, input) : input;
    if (value.epochNanoseconds % 1000000n !== 0n) {
      warn$1(s, "Temporal sub-millisecond precision discarded; use spacetime/temporal to preserve it");
    }
    s.epoch = value.epochMilliseconds;
    const native = value instanceof T.Instant ? value.toZonedDateTimeISO(temporalZone(s)) : value.withTimeZone(temporalZone(s));
    if (Math.round(s.offset() * 6e10) !== native.offsetNanoseconds) {
      warn$1(s, "Spacetime timezone rules differ from Temporal at this instant; use spacetime/temporal for native wall-clock values");
    }
    return s;
  }
  if (input instanceof T.PlainDate || input instanceof T.PlainDateTime) {
    return parseTemporal(s, isoCalendar(s, input).toZonedDateTime(temporalZone(s)));
  }
  if (incomplete(input, T)) {
    warn$1(s, "Temporal input requires a complete date; convert it to a PlainDateTime or ZonedDateTime first");
    s.epoch = null;
    return s;
  }
  return null;
};
const toTemporal = (s) => {
  const T = getTemporal();
  if (!T) {
    throw new Error("toTemporal() requires native Temporal (or a globally installed polyfill)");
  }
  if (!s.isValid()) {
    return null;
  }
  return T.Instant.fromEpochMilliseconds(Math.trunc(s.epoch)).toZonedDateTimeISO(temporalZone(s));
};

const MSEC_IN_HOUR$1 = 60 * 60 * 1e3;
const toUtc = (dstChange, offset, year) => {
  const [month, rest] = dstChange.split("/");
  const [day, hour, minute = "0"] = rest.split(":");
  return Date.UTC(year, Number(month) - 1, Number(day), Number(hour), Number(minute)) - offset * MSEC_IN_HOUR$1;
};
const inSummerTime = (epoch, start, end, summerOffset, winterOffset) => {
  const year = new Date(epoch).getUTCFullYear();
  const startUtc = start ? toUtc(start, winterOffset, year) : -Infinity;
  const endUtc = end ? toUtc(end, summerOffset, year) : Infinity;
  return epoch >= startUtc && epoch < endUtc;
};

const dstShift = (tz) => {
  if (tz === "australia/lord_howe" || tz === "australia/lhi") {
    return 0.5;
  }
  if (tz === "antarctica/troll") {
    return 2;
  }
  return 1;
};

const reg = /^([+-])([01][0-9]|2[0-3]):([0-5][0-9])$/;
const found = {};
const fixedName = (hours) => {
  const mins = Math.round(hours * 60);
  if (!(Math.abs(mins) < 1440)) {
    return null;
  }
  if (mins === 0) {
    return "etc/gmt";
  }
  if (mins % 60 === 0 && mins >= -720 && mins <= 840) {
    const num = mins / -60;
    return "etc/gmt" + (num > 0 ? "+" : "") + num;
  }
  return formatTimezone(mins / 60, ":");
};
const fixedZone = (tz) => {
  if (found[tz] === void 0) {
    const m = tz.match(reg);
    if (!m) {
      return void 0;
    }
    const mins = Number(m[2]) * 60 + Number(m[3]);
    found[tz] = { offset: (m[1] === "-" ? -mins : mins) / 60, hem: "n" };
  }
  return found[tz];
};

const quickOffset = (s) => {
  const zones = s.timezones;
  const obj = zones[s.tz] || fixedZone(s.tz);
  if (obj === void 0) {
    console.warn("Warning: couldn't find timezone " + s.tz);
    return 0;
  }
  if (obj.dst === void 0) {
    return obj.offset;
  }
  const jul = obj.offset;
  const shift = dstShift(s.tz);
  let dec = obj.offset + shift;
  if (obj.hem === "n") {
    dec = jul - shift;
  }
  const [start = "", end = ""] = obj.dst.split("->");
  const inSummer = inSummerTime(s.epoch, start, end, jul, dec);
  if (inSummer === true) {
    return jul;
  }
  return dec;
};

const tzdbVersion = "2026f";
var data = {
  "9|s": "2/dili,2/jayapura",
  "9|n": "2/chita,2/khandyga,2/pyongyang,2/seoul,2/tokyo,2/yakutsk,11/palau,japan,rok",
  "9.5|s|04/04:03->10/03:02": "4/adelaide,4/broken_hill,4/south,4/yancowinna",
  "9.5|s": "4/darwin,4/north",
  "8|s": "12/casey,2/makassar,4/perth,2/ujung_pandang,4/west",
  "8|n": "2/brunei,2/hong_kong,2/irkutsk,2/kuala_lumpur,2/kuching,2/macau,2/manila,2/shanghai,2/singapore,2/taipei,2/ulaanbaatar,2/chongqing,2/chungking,2/harbin,2/macao,2/ulan_bator,2/choibalsan,hongkong,prc,roc,singapore",
  "8.75|s": "4/eucla",
  "7|s": "12/davis,2/jakarta,2/pontianak,9/christmas",
  "7|n": "2/bangkok,2/barnaul,2/hovd,2/krasnoyarsk,2/novokuznetsk,2/novosibirsk,2/phnom_penh,2/ho_chi_minh,2/tomsk,2/vientiane,2/saigon",
  "6|s": "9/chagos",
  "6|n": "2/bishkek,2/dhaka,2/omsk,2/thimphu,2/urumqi,2/dacca,2/kashgar,2/thimbu",
  "6.5|s": "9/cocos",
  "6.5|n": "2/yangon,2/rangoon",
  "5|s": "12/mawson,12/vostok,9/kerguelen",
  "5|n": "2/almaty,2/aqtau,2/aqtobe,2/ashgabat,2/atyrau,2/dushanbe,2/karachi,2/oral,2/qyzylorda,2/qostanay,2/samarkand,2/tashkent,2/yekaterinburg,9/maldives,2/ashkhabad",
  "5.75|n": "2/kathmandu,2/katmandu",
  "5.5|n": "2/kolkata,2/colombo,2/calcutta",
  "4|s": "9/mahe,9/mauritius,9/reunion",
  "4|n": "2/baku,2/dubai,2/muscat,2/tbilisi,2/yerevan,8/astrakhan,8/samara,8/saratov,8/ulyanovsk",
  "4.5|n": "2/kabul",
  "3|s": "0/dar_es_salaam,0/nairobi,12/syowa,9/antananarivo,9/comoro,9/mayotte",
  "3|n|04/30:00->10/28:24": "0/cairo,egypt",
  "3|n|03/28:03->10/31:04": "2/famagusta,2/nicosia,8/athens,8/bucharest,8/chisinau,8/helsinki,8/kyiv,8/mariehamn,8/riga,8/sofia,8/tallinn,8/uzhgorod,8/vilnius,8/zaporozhye,8/nicosia,8/tiraspol,8/kiev,eet",
  "3|n|03/28:00->10/30:24": "2/beirut",
  "3|n|03/27:02->10/30:02": "2/gaza,2/hebron",
  "3|n|03/26:02->10/31:02": "2/jerusalem,2/tel_aviv,israel",
  "3|n": "0/addis_ababa,0/asmara,0/asmera,0/djibouti,0/kampala,0/mogadishu,2/aden,2/amman,2/baghdad,2/bahrain,2/damascus,2/kuwait,2/qatar,2/riyadh,8/istanbul,8/kirov,8/minsk,8/moscow,8/simferopol,8/volgograd,2/volgograd,2/istanbul,turkey,w-su",
  "3.5|n": "2/tehran,iran",
  "2|s": "0/blantyre,0/bujumbura,0/gaborone,0/harare,0/johannesburg,0/kigali,0/lubumbashi,0/lusaka,0/maputo,0/maseru,0/mbabane,0/windhoek",
  "2|n|03/28:02->10/31:03": "0/ceuta,arctic/longyearbyen,8/amsterdam,8/andorra,8/belgrade,8/berlin,8/bratislava,8/brussels,8/budapest,8/busingen,8/copenhagen,8/gibraltar,8/ljubljana,8/luxembourg,8/madrid,8/malta,8/monaco,8/oslo,8/paris,8/podgorica,8/prague,8/rome,8/san_marino,8/sarajevo,8/skopje,8/stockholm,8/tirane,8/vaduz,8/vatican,8/vienna,8/warsaw,8/zagreb,8/zurich,3/jan_mayen,poland,cet,met",
  "2|n|03/28:01->10/31:03": "12/troll",
  "2|n": "0/juba,0/khartoum,0/tripoli,8/kaliningrad,libya",
  "1|s": "0/brazzaville,0/kinshasa,0/luanda",
  "1|n|03/28:01->10/31:02": "3/canary,3/faroe,3/madeira,8/dublin,8/guernsey,8/isle_of_man,8/jersey,8/lisbon,8/london,3/faeroe,eire,8/belfast,gb-eire,gb,portugal,wet",
  "1|n": "0/algiers,0/bangui,0/douala,0/lagos,0/libreville,0/malabo,0/ndjamena,0/niamey,0/porto-novo,0/tunis",
  "14|n": "11/kiritimati",
  "13|s": "11/apia,11/enderbury,11/kanton,11/fakaofo,11/tongatapu",
  "12|s|04/04:03->09/26:02": "12/mcmurdo,11/auckland,12/south_pole,nz",
  "12|s": "11/fiji,11/funafuti,11/nauru,11/wallis",
  "12|n": "2/anadyr,2/kamchatka,11/kwajalein,11/majuro,11/tarawa,11/wake,kwajalein",
  "12.75|s|04/04:03:45->09/26:02:45": "11/chatham,nz-chat",
  "11|s|04/04:03->10/03:02": "11/norfolk",
  "11|s": "11/bougainville,11/efate,11/guadalcanal,11/noumea",
  "11|n": "2/magadan,2/sakhalin,2/srednekolymsk,11/kosrae,11/pohnpei,11/ponape",
  "10|s|04/04:03->10/03:02": "12/macquarie,4/currie,4/hobart,4/melbourne,4/sydney,4/act,4/canberra,4/nsw,4/tasmania,4/victoria",
  "10|s": "12/dumontdurville,4/brisbane,4/lindeman,11/port_moresby,4/queensland",
  "10|n": "2/ust-nera,2/vladivostok,11/guam,11/saipan,11/chuuk,11/truk,11/yap",
  "10.5|s|04/04:02->10/03:02": "4/lord_howe,4/lhi",
  "0|s": "0/casablanca,0/el_aaiun,3/st_helena",
  "0|n|03/28:00->10/31:01": "3/azores",
  "0|n": "0/abidjan,0/accra,0/bamako,0/banjul,0/bissau,0/conakry,0/dakar,0/freetown,0/lome,0/monrovia,0/nouakchott,0/ouagadougou,0/sao_tome,1/danmarkshavn,3/reykjavik,13/gmt,13/utc,0/timbuktu,13/greenwich,13/uct,13/universal,13/zulu,gmt-0,gmt+0,gmt0,greenwich,iceland,uct,universal,utc,zulu,13/unknown,factory",
  "-9|s": "11/gambier",
  "-9|n|03/14:02->11/07:02": "1/adak,1/atka,us/aleutian",
  "-9.5|s": "11/marquesas",
  "-8|s": "11/pitcairn",
  "-8|n|03/14:02->11/07:02": "1/anchorage,1/juneau,1/metlakatla,1/nome,1/sitka,1/yakutat,us/alaska",
  "-7|n|03/14:02->11/07:02": "1/los_angeles,1/santa_isabel,1/tijuana,1/ensenada,10/bajanorte,us/pacific-new,us/pacific,pst8pdt",
  "-7|n": "1/creston,1/dawson,1/dawson_creek,1/fort_nelson,1/hermosillo,1/mazatlan,1/phoenix,1/vancouver,1/whitehorse,6/pacific,6/yukon,10/bajasur,us/arizona,mst",
  "-6|s|04/03:22->09/04:22": "11/easter,7/easterisland",
  "-6|s": "11/galapagos",
  "-6|n|03/14:02->11/07:02": "1/boise,1/cambridge_bay,1/denver,1/ciudad_juarez,1/shiprock,navajo,us/mountain,mst7mdt",
  "-6|n": "1/bahia_banderas,1/belize,1/chihuahua,1/costa_rica,1/edmonton,1/el_salvador,1/guatemala,1/inuvik,1/managua,1/merida,1/mexico_city,1/monterrey,1/regina,1/swift_current,1/tegucigalpa,1/yellowknife,6/east-saskatchewan,6/mountain,6/saskatchewan,10/general",
  "-5|s": "1/eirunepe,1/guayaquil,1/lima,1/rio_branco,1/porto_acre,5/acre",
  "-5|n|03/14:02->11/07:02": "1/chicago,1/matamoros,1/menominee,1/north_dakota,1/ojinaga,1/rankin_inlet,1/resolute,1/indiana/knox,1/indiana/tell_city,1/north_dakota/beulah,1/north_dakota/center,1/north_dakota/new_salem,1/knox_in,us/central,us/indiana-starke,cst6cdt",
  "-5|n": "1/bogota,1/cancun,1/cayman,1/coral_harbour,1/jamaica,1/panama,1/rainy_river,1/winnipeg,1/atikokan,6/central,jamaica,est",
  "-4|s|04/03:24->09/05:00": "1/santiago,7/continental",
  "-4|s": "1/campo_grande,1/cuiaba,1/la_paz,1/manaus,1/porto_velho,5/west",
  "-4|n|03/14:02->11/07:02": "1/detroit,1/grand_turk,1/indiana,1/indianapolis,1/iqaluit,1/kentucky,1/louisville,1/montreal,1/nassau,1/new_york,1/nipigon,1/pangnirtung,1/port-au-prince,1/thunder_bay,1/toronto,1/indiana/marengo,1/indiana/petersburg,1/indiana/vevay,1/indiana/vincennes,1/indiana/winamac,1/kentucky/monticello,1/fort_wayne,1/indiana/indianapolis,1/kentucky/louisville,6/eastern,us/east-indiana,us/eastern,us/michigan,est5edt",
  "-4|n": "1/anguilla,1/antigua,1/aruba,1/barbados,1/blanc-sablon,1/boa_vista,1/caracas,1/curacao,1/dominica,1/grenada,1/guadeloupe,1/guyana,1/havana,1/kralendijk,1/lower_princes,1/marigot,1/martinique,1/montserrat,1/port_of_spain,1/puerto_rico,1/santo_domingo,1/st_barthelemy,1/st_kitts,1/st_lucia,1/st_thomas,1/st_vincent,1/tortola,1/virgin,cuba",
  "-3|s": "1/araguaina,1/argentina,1/asuncion,1/bahia,1/belem,1/buenos_aires,1/catamarca,1/cordoba,1/coyhaique,1/fortaleza,1/jujuy,1/maceio,1/mendoza,1/montevideo,1/punta_arenas,1/recife,1/santarem,1/sao_paulo,12/palmer,12/rothera,3/stanley,1/argentina/la_rioja,1/argentina/rio_gallegos,1/argentina/salta,1/argentina/san_juan,1/argentina/san_luis,1/argentina/tucuman,1/argentina/ushuaia,1/argentina/comodrivadavia,1/argentina/buenos_aires,1/argentina/catamarca,1/argentina/cordoba,1/argentina/jujuy,1/argentina/mendoza,1/argentina/rosario,1/rosario,5/east",
  "-3|n|03/14:02->11/07:02": "1/glace_bay,1/goose_bay,1/halifax,1/moncton,1/thule,3/bermuda,6/atlantic",
  "-3|n": "1/cayenne,1/paramaribo",
  "-2|s": "1/noronha,3/south_georgia,5/denoronha",
  "-2|n|03/14:02->11/07:02": "1/miquelon",
  "-2.5|n|03/14:02->11/07:02": "1/st_johns,6/newfoundland",
  "-1|n|03/27:23->10/30:24": "1/nuuk,1/scoresbysund,1/godthab",
  "-1|n": "3/cape_verde",
  "-11|s": "11/niue,11/pago_pago,11/samoa,us/samoa",
  "-11|n": "11/midway",
  "-10|s": "11/rarotonga,11/tahiti",
  "-10|n": "11/honolulu,11/johnston,us/hawaii,hst"
};

var prefixes = [
  "africa",
  "america",
  "asia",
  "atlantic",
  "australia",
  "brazil",
  "canada",
  "chile",
  "europe",
  "indian",
  "mexico",
  "pacific",
  "antarctica",
  "etc"
];

const all = {};
Object.keys(data).forEach((k) => {
  const split = k.split("|");
  const obj = {
    offset: Number(split[0]),
    hem: split[1]
  };
  if (split[2]) {
    obj.dst = split[2];
  }
  const names = data[k].split(",");
  names.forEach((str) => {
    str = str.replace(/(^[0-9]+)\//, (_before, num) => {
      return prefixes[Number(num)] + "/";
    });
    all[str] = obj;
  });
});
all.utc = {
  offset: 0,
  hem: "n"
  //default to northern hemisphere - (sorry!)
};
for (let i = -14; i <= 14; i += 1) {
  const num = i > 0 ? "+" + i : String(i);
  let name = "etc/gmt" + num;
  all[name] = {
    offset: i * -1,
    //they're negative!
    hem: "n"
    //(sorry)
  };
  name = "utc/gmt" + num;
  all[name] = {
    offset: i * -1,
    hem: "n"
  };
}

const fallbackTZ = "utc";
const safeIntl = () => {
  if (typeof Intl === "undefined" || typeof Intl.DateTimeFormat === "undefined") {
    return null;
  }
  const format = Intl.DateTimeFormat();
  if (typeof format === "undefined" || typeof format.resolvedOptions === "undefined") {
    return null;
  }
  const timezone = format.resolvedOptions().timeZone;
  if (!timezone) {
    return null;
  }
  return timezone.toLowerCase();
};
const guessTz = () => {
  const timezone = safeIntl();
  if (timezone === null) {
    return fallbackTZ;
  }
  return timezone;
};

const offsetPattern = /^(?:(?:etc|utc)\/)?(?:(utc|gmt)\s*)?([+-]?)(\d+)(?:(\.\d+)|:([0-5]\d))?(?:\s*(?:h|hrs?|hours?))?$/i;
const embeddedHours = /(?:^|\s)([+-]?\d+(?:\.\d+|:[0-5]\d)?\s*(?:h|hrs?|hours?))$/i;
const parseOffset = (tz) => {
  const input = tz.trim();
  let match = input.match(offsetPattern);
  if (!match) {
    const embedded = input.match(embeddedHours);
    if (embedded) {
      match = embedded[1].match(offsetPattern);
    }
  }
  if (!match) {
    return null;
  }
  const [, prefix, sign, hours, fraction = "0", minutes = "0"] = match;
  let num = Number(hours) + Number(fraction) + Number(minutes) / 60;
  if (sign === "-") {
    num *= -1;
  }
  if (prefix != null && prefix.toLowerCase() === "gmt") {
    num *= -1;
  }
  return fixedName(num);
};

let local = guessTz();
const isUtc = /^(?:z|(?:etc\/)?(?:utc|uct|universal|zulu))$/;
const cities = {};
Object.keys(all).forEach((k) => {
  const city = k.split("/").pop().replace(/_/g, " ");
  cities[city] = k;
});
const normalize$1 = (tz) => {
  tz = tz.replace(/ time/g, "");
  tz = tz.replace(/ (standard|daylight|summer)/g, "");
  tz = tz.replace(/\b(east|west|north|south)ern/g, "$1");
  tz = tz.replace(/\b(africa|america|australia)n/g, "$1");
  tz = tz.replace(/\beuropean/g, "europe");
  tz = tz.replace(/islands/g, "island");
  return tz;
};
const lookupTz = (str, zones) => {
  if (!str) {
    if (!zones.hasOwnProperty(local)) {
      console.warn(`Unrecognized IANA id '${local}'. Setting fallback tz to UTC.`);
      local = "utc";
    }
    return local;
  }
  if (typeof str !== "string") {
    console.error("Timezone must be a string - recieved: '", str, "'\n");
  }
  let tz = str.trim();
  tz = tz.toLowerCase();
  if (isUtc.test(tz)) {
    return "utc";
  }
  if (zones.hasOwnProperty(tz) === true) {
    return tz;
  }
  tz = normalize$1(tz);
  if (zones.hasOwnProperty(tz) === true) {
    return tz;
  }
  if (cities.hasOwnProperty(tz) === true) {
    return cities[tz];
  }
  if (/[0-9]/.test(tz) === true) {
    const id = parseOffset(tz);
    if (id) {
      return id;
    }
  }
  throw new Error(
    "Spacetime: Cannot find timezone named: '" + str + "'. Please enter an IANA timezone id."
  );
};

const monthLengths = [
  31,
  // January - 31 days
  28,
  // February - 28 days in a common year and 29 days in leap years
  31,
  // March - 31 days
  30,
  // April - 30 days
  31,
  // May - 31 days
  30,
  // June - 30 days
  31,
  // July - 31 days
  31,
  // August - 31 days
  30,
  // September - 30 days
  31,
  // October - 31 days
  30,
  // November - 30 days
  31
  // December - 31 days
];

const parseMs = function(str = "") {
  str = String(str);
  if (str.length > 3) {
    str = str.substring(0, 3);
  } else if (str.length === 1) {
    str = str + "00";
  } else if (str.length === 2) {
    str = str + "0";
  }
  return Number(str) || 0;
};
const parseTime = (s, str = "") => {
  str = str.trim().toLowerCase();
  if (!str) {
    return s.startOf("day");
  }
  let arr = str.match(/^([0-9]{1,2}):([0-9]{2})(?::([0-9]{1,2})(?:[:.]([0-9]+))?|\.([0-9]+))?(?: ?(am|pm|gmt))?$/);
  if (arr !== null) {
    const [, hour, minute, sec, secFraction, minFraction, suffix] = arr;
    const ms = secFraction ?? minFraction;
    const h = Number(hour);
    const m = Number(minute);
    const ampm = suffix === "am" || suffix === "pm";
    if (h > 23 || m > 59 || Number(sec || 0) > 59 || ampm && (h < 1 || h > 12)) {
      s.epoch = null;
      return s;
    }
    s = s.hour(h);
    s = s.minute(m);
    s = s.second(Number(sec || 0));
    s = s.millisecond(parseMs(ms));
    if (ampm) {
      s = s.ampm(suffix);
    }
    return s;
  }
  arr = str.match(/^([0-9]{1,2}) ?(am|pm)$/);
  if (arr !== null && arr[1]) {
    const h = Number(arr[1]);
    if (h > 12 || h < 1) {
      s.epoch = null;
      return s;
    }
    s = s.hour(arr[1] || 0);
    s = s.ampm(arr[2]);
    s = s.startOf("hour");
    return s;
  }
  s.epoch = null;
  return s;
};

let shortMonths = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec"
];
let longMonths = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december"
];
function buildMapping() {
  const obj = {
    sep: 8
    //support this format
  };
  for (let i = 0; i < shortMonths.length; i++) {
    obj[shortMonths[i]] = i;
  }
  for (let i = 0; i < longMonths.length; i++) {
    obj[longMonths[i]] = i;
  }
  return obj;
}
function short$1() {
  return shortMonths;
}
function long$1() {
  return longMonths;
}
function mapping$1() {
  return buildMapping();
}
function set$5(i18n) {
  shortMonths = i18n.short || shortMonths;
  longMonths = i18n.long || longMonths;
}

const validate$1 = (obj) => {
  if (monthLengths.hasOwnProperty(obj.month) !== true || obj.date < 1) {
    return false;
  }
  if (obj.month === 1) {
    if (isLeapYear(obj.year) && obj.date <= 29) {
      return true;
    } else {
      return obj.date <= 28;
    }
  }
  const max = monthLengths[obj.month] || 0;
  if (obj.date <= max) {
    return true;
  }
  return false;
};
const fromWeekDate = (year, week, weekday) => {
  if (week < 1 || week > 53 || weekday < 1 || weekday > 7) {
    return null;
  }
  const jan1 = /* @__PURE__ */ new Date(0);
  jan1.setUTCFullYear(year, 0, 1);
  const dow = jan1.getUTCDay();
  if (week === 53 && dow !== 4 && (dow !== 3 || isLeapYear(year) === false)) {
    return null;
  }
  const jan4 = /* @__PURE__ */ new Date(0);
  jan4.setUTCFullYear(year, 0, 4);
  const monday = 4 - ((jan4.getUTCDay() || 7) - 1);
  const d = /* @__PURE__ */ new Date(0);
  d.setUTCFullYear(year, 0, monday + (week - 1) * 7 + (weekday - 1));
  return { year: d.getUTCFullYear(), month: d.getUTCMonth(), date: d.getUTCDate() };
};
const clampDate = (obj) => {
  let max = monthLengths[obj.month] || 31;
  if (obj.month === 1 && isLeapYear(obj.year)) {
    max = 29;
  }
  return Math.min(obj.date, max);
};
const parseYear = (str = "", today) => {
  str = str.trim();
  if (/^'?[0-9][0-9]$/.test(str) === true) {
    const num = Number(str.replace(/'/, ""));
    if (num > 50) {
      return 1900 + num;
    }
    return 2e3 + num;
  }
  const year = parseInt(str, 10);
  if (!Number.isNaN(year)) {
    return year;
  }
  return today?.year ?? (/* @__PURE__ */ new Date()).getFullYear();
};
const parseMonth = function(str) {
  const months = mapping$1();
  str = str.toLowerCase().trim();
  if (str === "sept") {
    return months.sep;
  }
  return months[str];
};
const parseTz = function(str) {
  str = str.trim();
  str = str.replace(/[[\]]/g, "");
  return str;
};
const gmtOffset$1 = (time = "") => {
  if (/gmt$/i.test(time.trim())) {
    return "+00:00";
  }
  return void 0;
};

const getDefaults = () => ({
  year: (/* @__PURE__ */ new Date()).getFullYear(),
  month: 0,
  date: 1
});
const units$6 = ["year", "month", "date", "hour", "minute", "second", "millisecond"];
const parseArray$1 = (s, arr, today) => {
  if (arr.length === 0) {
    return s;
  }
  const defaults = getDefaults();
  for (let i = 0; i < units$6.length; i++) {
    let num = arr[i];
    if (num == null) {
      num = today[units$6[i]];
    }
    if (num == null) {
      num = defaults[units$6[i]];
    }
    if (num == null) {
      num = 0;
    }
    s = setUnit(s, units$6[i], num);
  }
  return s;
};
const objectTimezone$1 = (obj, first, second) => {
  const fields = obj;
  for (const key of [first, second]) {
    const value = fields[key];
    if (typeof value === "string" && value !== "") {
      return value;
    }
  }
  return void 0;
};
const parseObject$1 = (s, obj) => {
  if (Object.keys(obj).length === 0) {
    return s;
  }
  obj = Object.assign({}, getDefaults(), obj);
  const zone = objectTimezone$1(obj, "timezone", "tz");
  if (zone !== void 0) {
    s.tz = lookupTz(zone, s.timezones);
  }
  for (let i = 0; i < units$6.length; i++) {
    const unit = units$6[i];
    if (obj[unit] !== void 0) {
      s = setUnit(s, unit, obj[unit]);
    }
  }
  return s;
};
const toParts = (today = {}) => {
  const out = {};
  units$6.forEach((unit) => {
    const value = today[unit];
    if (value === void 0 || value === null) {
      return;
    }
    if (unit === "month" && typeof value === "string" && isNaN(Number(value))) {
      const month = parseMonth(value);
      if (month !== void 0) {
        out.month = month;
      }
      return;
    }
    out[unit] = Number(value);
  });
  return out;
};
const parseNumber$1 = function(s, input) {
  const minimumEpoch = 25e8;
  if (input > 0 && input < minimumEpoch && s.silent === false) {
    console.warn("  - Warning: You are setting the date to January 1970.");
    console.warn("       -   did input seconds instead of milliseconds?");
  }
  s.epoch = input;
  return s;
};
var fns = {
  parseArray: parseArray$1,
  parseObject: parseObject$1,
  parseNumber: parseNumber$1,
  objectTimezone: objectTimezone$1
};

const getNow = function(s) {
  s.epoch = Date.now();
  Object.keys(s._today || {}).forEach((k) => {
    if (isUnitKey(k)) {
      s = setUnit(s, k, s._today[k]);
    }
  });
  return s;
};
const dates = {
  now: (s) => {
    return getNow(s);
  },
  today: (s) => {
    return getNow(s);
  },
  tonight: (s) => {
    s = getNow(s);
    s = s.hour(18);
    return s;
  },
  tomorrow: (s) => {
    s = getNow(s);
    s = s.add(1, "day");
    s = s.startOf("day");
    return s;
  },
  yesterday: (s) => {
    s = getNow(s);
    s = s.subtract(1, "day");
    s = s.startOf("day");
    return s;
  },
  christmas: (s) => {
    const year = getNow(s).year();
    s = s.set([year, 11, 25, 18, 0, 0]);
    return s;
  },
  "new years": (s) => {
    const year = getNow(s).year();
    s = s.set([year, 11, 31, 18, 0, 0]);
    return s;
  }
};
dates["new years eve"] = dates["new years"];

const normalize = function(str) {
  str = str.replace(/\b(mon|tues?|wed|wednes|thur?s?|fri|sat|satur|sun)(day)?\b/i, "");
  str = str.replace(/([0-9])(th|rd|st|nd)/, "$1");
  str = str.replace(/([0-9]{1,2}:[0-9]{2}:[0-9]{2}),([0-9])/g, "$1.$2");
  str = str.replace(/,/g, "");
  str = str.replace(/ +/g, " ").trim();
  return str;
};

const parsers$4 = [
  //iso-this 1998-05-30T22:00:00:000Z, iso-that 2017-04-03T08:00:00-0700
  // optionally supports Temporal fmt w/ [IANA]
  {
    // offset must start with 'Z' or a sign, so it shares no leading char with
    // the preceding time group ([0-9.:]+) -> no ambiguous split -> linear match.
    reg: /^(-?0{0,2}[0-9]{3,4})-([0-9]{1,2})-([0-9]{1,2})[T ]([0-9.:]+)(Z|[+-][0-9:]+)?(\[[^[\]]*\])?(\[[^[\]]*\])?$/i,
    parse: (m) => {
      const parts = {
        year: Number(m[1]),
        month: parseInt(m[2], 10) - 1,
        date: Number(m[3])
      };
      if (validate$1(parts) === false) {
        return null;
      }
      const timezone = m[6] ? parseTz(m[6]) : "";
      return timezone ? { parts, timezone, offset: m[5], time: m[4] } : { parts, offset: m[5], time: m[4] };
    }
  },
  //short-iso "2015-03-25" or "2015/03/25" or "2015/03/25 12:26:14 PM"
  {
    reg: /^([0-9]{4})[\-/. ]([0-9]{1,2})[\-/. ]([0-9]{1,2})( [0-9]{1,2}(:[0-9]{0,2})?(:[0-9]{0,3})? ?(am|pm)?)?$/i,
    parse: (m) => {
      const parts = {
        year: Number(m[1]),
        month: parseInt(m[2], 10) - 1,
        date: parseInt(m[3], 10)
      };
      if (parts.month >= 12) {
        parts.date = parseInt(m[2], 10);
        parts.month = parseInt(m[3], 10) - 1;
      }
      if (validate$1(parts) === false) {
        return null;
      }
      return { parts, time: m[4] || "" };
    }
  },
  //text-month "2015-feb-25"
  {
    reg: /^([0-9]{4})[\-/. ]([a-z]+)[\-/. ]([0-9]{1,2})( [0-9]{1,2}(:[0-9]{0,2})?(:[0-9]{0,3})? ?(am|pm)?)?$/i,
    parse: (m, s) => {
      const parts = {
        year: parseYear(m[1], s._today),
        month: parseMonth(m[2]),
        date: toCardinal(m[3] || "")
      };
      if (validate$1(parts) === false) {
        return null;
      }
      return { parts, time: m[4] || "" };
    }
  },
  // iso week-date "2017-W14-1", "2017W141", or "2017-W14" for its monday - with an optional time
  {
    reg: /^([0-9]{4})-?W([0-9]{2})(?:-?([1-7]))?(?:[T ]([0-9.:]+)(Z|[+-][0-9:]+)?)?$/i,
    parse: (m) => {
      const parts = fromWeekDate(Number(m[1]), Number(m[2]), Number(m[3] || 1));
      if (parts === null) {
        return null;
      }
      return { parts, time: m[4] || "", offset: m[5] };
    }
  }
];

const parsers$3 = [
  //mm/dd/yyyy or mm/dd/yy - "6/28/2019, 12:26:14 PM"
  {
    reg: /^([0-9]{1,2})[-/.]([0-9]{1,2})(?:[\-/.]([0-9]{4}|[0-9]{2}))?( [0-9]{1,2}:[0-9]{2}:?[0-9]{0,2} ?(am|pm|gmt)?)?$/i,
    parse: (arr, s) => {
      let month = parseInt(arr[1], 10) - 1;
      let date = parseInt(arr[2], 10);
      if (s.british || month >= 12) {
        date = parseInt(arr[1], 10);
        month = parseInt(arr[2], 10) - 1;
      }
      const parts = {
        date,
        month,
        year: parseYear(arr[3], s._today)
      };
      if (validate$1(parts) === false) {
        return null;
      }
      return { parts, time: arr[4] || "", offset: gmtOffset$1(arr[4]) };
    }
  },
  //alt short format - "feb-25-2015"
  {
    reg: /^([a-z]+)[\-/. ]([0-9]{1,2})[\-/. ]?([0-9]{4}|'[0-9]{2})?( [0-9]{1,2}(:[0-9]{0,2})?(:[0-9]{0,3})? ?(am|pm)?)?$/i,
    parse: (arr, s) => {
      const parts = {
        year: parseYear(arr[3], s._today),
        month: parseMonth(arr[1]),
        date: toCardinal(arr[2] || "")
      };
      if (validate$1(parts) === false) {
        return null;
      }
      return { parts, time: arr[4] || "" };
    }
  },
  //Long "Mar 25 2015"
  //February 22, 2017 15:30:00
  {
    reg: /^([a-z]+) ([0-9]{1,2})( [0-9]{4})?( ([0-9:]+( ?am| ?pm| ?gmt)?))?$/i,
    parse: (arr, s) => {
      const parts = {
        year: parseYear(arr[3], s._today),
        month: parseMonth(arr[1]),
        date: toCardinal(arr[2] || "")
      };
      if (validate$1(parts) === false) {
        return null;
      }
      return { parts, time: arr[4] || "", offset: gmtOffset$1(arr[4]) };
    }
  },
  // 'Sun Mar 14 15:09:48 +0000 2021'
  {
    reg: /^([a-z]+) ([0-9]{1,2}) ([0-9]{1,2}:[0-9]{2}:?[0-9]{0,2})( \+[0-9]{4})?( [0-9]{4})?$/i,
    parse: (arr, s) => {
      const [, month, date, time, offset, year] = arr;
      const parts = {
        year: parseYear(year, s._today),
        month: parseMonth(month),
        date: toCardinal(date || "")
      };
      if (validate$1(parts) === false) {
        return null;
      }
      return { parts, offset, time };
    }
  },
  // Date.toString() - 'Mon Jun 17 2019 11:00:00 GMT-0700 (Pacific Daylight Time)'
  // (the weekday is already stripped by normalize)
  {
    reg: /^([a-z]+) ([0-9]{1,2}) ([0-9]{4}) ([0-9]{1,2}:[0-9]{2}:?[0-9]{0,2}) (?:gmt)?([+-][0-9]{4})/i,
    parse: (arr, s) => {
      const [, month, date, year, time, offset] = arr;
      const parts = {
        year: parseYear(year, s._today),
        month: parseMonth(month),
        date: toCardinal(date || "")
      };
      if (validate$1(parts) === false) {
        return null;
      }
      return { parts, offset, time };
    }
  }
];

const parsers$2 = [
  //common british format - "25-feb-2015"
  {
    reg: /^([0-9]{1,2})[-/]([a-z]+)[\-/]?([0-9]{4})?$/i,
    parse: (m, s) => {
      const parts = {
        year: parseYear(m[3], s._today),
        month: parseMonth(m[2]),
        date: toCardinal(m[1] || "")
      };
      if (validate$1(parts) === false) {
        return null;
      }
      return { parts, time: "" };
    }
  },
  // "25 Mar 2015"
  {
    reg: /^([0-9]{1,2})( [a-z]+)( [0-9]{4}| '[0-9]{2})? ?([0-9]{1,2}:[0-9]{2}:?[0-9]{0,2} ?(am|pm|gmt)?)?$/i,
    parse: (m, s) => {
      const parts = {
        year: parseYear(m[3], s._today),
        month: parseMonth(m[2]),
        date: toCardinal(m[1])
      };
      if (validate$1(parts) === false) {
        return null;
      }
      return { parts, time: m[4] || "", offset: gmtOffset$1(m[4]) };
    }
  },
  // 01-jan-2020
  {
    reg: /^([0-9]{1,2})[. \-/]([a-z]+)[. \-/]([0-9]{4})?( [0-9]{1,2}(:[0-9]{0,2})?(:[0-9]{0,3})? ?(am|pm)?)?$/i,
    parse: (m) => {
      const parts = {
        date: Number(m[1]),
        month: parseMonth(m[2]),
        year: Number(m[3])
      };
      if (validate$1(parts) === false) {
        return null;
      }
      return { parts, time: m[4] || "" };
    }
  }
];

const parsers$1 = [
  // '2012-06' month-only
  {
    reg: /^([0-9]{4})[\-/]([0-9]{2})$/,
    parse: (m) => {
      const parts = {
        year: Number(m[1]),
        month: parseInt(m[2], 10) - 1,
        date: 1
      };
      if (validate$1(parts) === false) {
        return null;
      }
      return { parts, time: "" };
    }
  },
  //February 2017 (implied date)
  {
    reg: /^([a-z]+) ([0-9]{4})$/i,
    parse: (arr, s) => {
      const parts = {
        year: parseYear(arr[2], s._today),
        month: parseMonth(arr[1]),
        date: s._today.date || 1
      };
      parts.date = clampDate(parts);
      if (validate$1(parts) === false) {
        return null;
      }
      return { parts, time: "" };
    }
  },
  {
    // 'q2 2002'
    reg: /^(q[1-4])( of)?( [0-9]{4})?$/i,
    parse: (arr) => {
      const year = (arr[3] || "").trim();
      return { quarter: arr[1] || "", parts: year ? { year: Number(year) } : void 0 };
    }
  },
  {
    // 'summer 2002'
    reg: /^(spring|summer|winter|fall|autumn)( of)?( [0-9]{4})?$/i,
    parse: (arr) => {
      const year = (arr[3] || "").trim();
      return { season: arr[1].toLowerCase(), parts: year ? { year: Number(year) } : void 0 };
    }
  },
  {
    // '200bc'
    reg: /^[0-9,]+ ?b\.?c\.?$/i,
    parse: (arr) => {
      let str = arr[0] || "";
      str = str.replace(/^([0-9,]+) ?b\.?c\.?$/i, "-$1");
      const d = /* @__PURE__ */ new Date();
      const parts = {
        year: parseInt(str.trim(), 10),
        month: d.getMonth(),
        date: d.getDate()
      };
      parts.date = clampDate(parts);
      if (validate$1(parts) === false) {
        return null;
      }
      return { parts, time: "" };
    }
  },
  {
    // '200ad'
    reg: /^[0-9,]+ ?(a\.?d\.?|c\.?e\.?)$/i,
    parse: (arr) => {
      let str = arr[0] || "";
      str = str.replace(/,/g, "");
      const d = /* @__PURE__ */ new Date();
      const parts = {
        year: parseInt(str.trim(), 10),
        month: d.getMonth(),
        date: d.getDate()
      };
      parts.date = clampDate(parts);
      if (validate$1(parts) === false) {
        return null;
      }
      return { parts, time: "" };
    }
  },
  {
    // '1992'
    reg: /^[0-9]{4}( ?a\.?d\.?)?$/i,
    parse: (arr, s) => {
      const today = s._today;
      const d = /* @__PURE__ */ new Date();
      const parts = {
        year: parseYear(arr[0], today),
        month: today.month ?? d.getMonth(),
        // using today's date, but a new month is awkward.
        date: today.date || (today.month !== void 0 ? 1 : d.getDate())
      };
      parts.date = clampDate(parts);
      if (validate$1(parts) === false) {
        return null;
      }
      return { parts, time: "" };
    }
  }
];

const parsers = [...parsers$4, ...parsers$3, ...parsers$2, ...parsers$1];

const offsetHours = (offset) => {
  if (!offset) {
    return null;
  }
  offset = offset.trim().toLowerCase();
  if (offset === "z") {
    return 0;
  }
  const match = offset.match(/^([+-]?)([0-9]{2})(?::?([0-9]{2}))?$/);
  if (!match) {
    return null;
  }
  const hours = Number(match[2]);
  const minutes = Number(match[3] || 0);
  if (hours > 23 || minutes > 59) {
    return null;
  }
  return (hours + minutes / 60) * (match[1] === "-" ? -1 : 1) || 0;
};

const millisecond = 1;
const second = 1e3;
const minute = 6e4;
const hour = 36e5;
const day = 864e5;
const week$1 = 6048e5;
const month$1 = 864e5 * 29.5;
const year$1 = 3154e7;
const ms = {
  millisecond,
  second,
  minute,
  hour,
  day,
  date: day,
  week: week$1,
  month: month$1,
  year: year$1,
  // plurals
  milliseconds: millisecond,
  seconds: second,
  minutes: minute,
  hours: hour,
  days: day,
  dates: day,
  weeks: week$1,
  months: month$1,
  years: year$1
};

const walk = (s, n, fn, unit, previous) => {
  const current = s.d[fn]();
  if (current === n) {
    return;
  }
  const startUnit = previous === null ? null : s.d[previous]();
  const original = s.epoch;
  const diff = n - current;
  s.epoch += ms[unit] * diff;
  if (unit === "day") {
    if (Math.abs(diff) > 28 && n < 28) {
      s.epoch += ms.hour;
    }
  }
  if (previous !== null && startUnit !== s.d[previous]()) {
    s.epoch = original;
  }
  const halfStep = ms[unit] / 2;
  while (s.d[fn]() < n) {
    s.epoch += halfStep;
  }
  while (s.d[fn]() > n) {
    s.epoch -= halfStep;
    if (previous !== null && startUnit !== s.d[previous]()) {
      const before = s.d.getTime();
      s.epoch += halfStep;
      const target = s.d;
      target[fn.replace("get", "set")](n);
      s.epoch += target.getTime() - before - halfStep;
      break;
    }
  }
  if (previous !== null && startUnit !== s.d[previous]()) {
    s.epoch = original;
  }
};
const units$5 = {
  year: {
    valid: (n) => n > -4e3 && n < 4e3,
    walkTo: (s, n) => walk(s, n, "getUTCFullYear", "year", null)
  },
  month: {
    valid: (n) => n >= 0 && n <= 11,
    walkTo: (s, n) => {
      const d = s.d;
      const current = d.getUTCMonth();
      const original = s.epoch;
      const startUnit = d.getUTCFullYear();
      if (current === n) {
        return;
      }
      const diff = n - current;
      s.epoch += ms.day * (diff * 28);
      if (startUnit !== s.d.getUTCFullYear()) {
        s.epoch = original;
      }
      while (s.d.getUTCMonth() < n) {
        s.epoch += ms.day;
      }
      while (s.d.getUTCMonth() > n) {
        s.epoch -= ms.day;
      }
    }
  },
  date: {
    valid: (n) => n > 0 && n <= 31,
    walkTo: (s, n) => walk(s, n, "getUTCDate", "day", "getUTCMonth")
  },
  hour: {
    valid: (n) => n >= 0 && n < 24,
    walkTo: (s, n) => walk(s, n, "getUTCHours", "hour", "getUTCDate")
  },
  minute: {
    valid: (n) => n >= 0 && n < 60,
    walkTo: (s, n) => walk(s, n, "getUTCMinutes", "minute", "getUTCHours")
  },
  second: {
    valid: (n) => n >= 0 && n < 60,
    walkTo: (s, n) => {
      s.epoch = s.seconds(n).epoch;
    }
  },
  millisecond: {
    valid: (n) => n >= 0 && n < 1e3,
    walkTo: (s, n) => {
      s.epoch = s.milliseconds(n).epoch;
    }
  }
};
const walkTo = (s, wants) => {
  const keys = Object.keys(units$5);
  const old = s.clone();
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    let n = wants[k];
    if (n === void 0) {
      n = getUnit(old, k);
    }
    if (typeof n === "string") {
      n = parseInt(n, 10);
    }
    if (!units$5[k].valid(n)) {
      s.epoch = null;
      if (s.silent === false) {
        console.warn("invalid " + k + ": " + n);
      }
      return;
    }
    units$5[k].walkTo(s, n);
  }
  return;
};

const MSEC_IN_HOUR = 60 * 60 * 1e3;
const apply = (s, parsed, given) => {
  const asked = s.tz;
  let zone = s.tz;
  if (parsed.timezone) {
    s = s.timezone(parsed.timezone);
    zone = s.tz;
  }
  const offset = offsetHours(parsed.offset);
  if (parsed.offset !== void 0 && offset === null) {
    s.epoch = null;
    return s;
  }
  if (offset !== null) {
    s.tz = "etc/gmt";
  }
  if (parsed.parts) {
    walkTo(s, parsed.parts);
  }
  if (parsed.quarter) {
    s = s.quarter(parsed.quarter);
  }
  if (parsed.season) {
    s = s.season(parsed.season);
  }
  if (parsed.time !== void 0) {
    s = parseTime(s, parsed.time);
  }
  if (offset !== null) {
    if (s.isValid()) {
      s.epoch = Math.round(s.epoch - offset * MSEC_IN_HOUR);
    }
    if (parsed.timezone) {
      s.tz = zone;
    } else if (/^\s*z\s*$/i.test(parsed.offset)) {
      s.tz = "utc";
    } else {
      s.tz = fixedName(offset) || zone;
    }
  }
  if (given && (offset !== null || parsed.timezone)) {
    s.tz = asked;
  }
  return s;
};
const parseString = function(s, input, given = false) {
  if (input.length > 500) {
    if (s.silent === false) {
      console.warn("Warning: didn't parse long date-string.");
    }
    s.epoch = null;
    return s;
  }
  for (let i = 0; i < parsers.length; i++) {
    const m = input.match(parsers[i].reg);
    if (m) {
      const parsed = parsers[i].parse(m, s);
      if (parsed !== null) {
        const res = apply(s.clone(), parsed, given);
        if (res.isValid()) {
          return res;
        }
      }
    }
  }
  if (s.silent === false) {
    console.warn("Warning: couldn't parse date-string: '" + input + "'");
  }
  s.epoch = null;
  return s;
};

const { parseArray, parseObject, parseNumber, objectTimezone } = fns;
const parseInput = (s, input, timezone) => {
  if (typeof input === "number") {
    return parseNumber(s, input);
  }
  const today = s._today || getDefaults();
  s.epoch = Date.now();
  if (s._today && isObject(s._today) && Object.keys(s._today).length > 0) {
    const res = parseObject(s, today);
    if (res.isValid()) {
      s.epoch = res.epoch;
    }
  }
  if (input === null || input === void 0 || input === "") {
    return s;
  }
  const native = parseTemporal(s, input);
  if (native) {
    return native;
  }
  if (Object.prototype.toString.call(input) === "[object Date]") {
    s.epoch = input.getTime();
    return s;
  }
  if (Array.isArray(input)) {
    s = parseArray(s, input, today);
    return s;
  }
  if (isObject(input)) {
    if ("epoch" in input) {
      s.epoch = typeof input.epoch === "number" ? input.epoch : NaN;
      const zone = objectTimezone(input, "tz", "timezone");
      if (zone !== void 0) {
        const found = lookupTz(zone, s.timezones);
        if (timezone == null) {
          s.tz = found;
        }
      }
      return s;
    }
    const obj = Object.assign({}, today, input);
    const asked = s.tz;
    s = parseObject(s, obj);
    if (timezone != null && s.tz !== asked) {
      s.tz = asked;
    }
    return s;
  }
  if (typeof input !== "string") {
    return s;
  }
  input = normalize(input);
  if (dates.hasOwnProperty(input) === true) {
    s = dates[input](s);
    return s;
  }
  return parseString(s, input, timezone != null);
};

let shortDays = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
let longDays = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
function short() {
  return shortDays;
}
function long() {
  return longDays;
}
function set$4(i18n) {
  shortDays = i18n.short || shortDays;
  longDays = i18n.long || longDays;
}
const aliases$1 = {
  mo: 1,
  tu: 2,
  we: 3,
  th: 4,
  fr: 5,
  sa: 6,
  su: 7,
  tues: 2,
  weds: 3,
  wedn: 3,
  thur: 4,
  thurs: 4
};

let titleCaseEnabled = true;
function useTitleCase() {
  return titleCaseEnabled;
}
function set$3(val) {
  titleCaseEnabled = val;
}

const isoOffset$1 = (s) => {
  const offset = s.timezone().current.offset;
  return !offset ? "Z" : formatTimezone(offset, ":");
};

const timezoneShort = (s) => {
  const offset = isoOffset$1(s);
  const fallback = offset === "Z" ? "UTC" : `UTC${offset}`;
  if (typeof Intl === "undefined" || typeof Intl.DateTimeFormat !== "function") {
    return fallback;
  }
  try {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: s.timezone().name,
      timeZoneName: "short"
    });
    const name = formatter.formatToParts(s.epoch).find((part) => part.type === "timeZoneName");
    return name?.value || fallback;
  } catch {
    return fallback;
  }
};

const applyCaseFormat = (str) => {
  if (useTitleCase()) {
    return titleCase$1(str);
  }
  return str;
};
const padYear = (num) => {
  if (num >= 0) {
    return zeroPad(num, 4);
  } else {
    num = Math.abs(num);
    return "-" + zeroPad(num, 4);
  }
};
const format = {
  day: (s) => applyCaseFormat(s.dayName()),
  "day-short": (s) => applyCaseFormat(short()[s.day()]),
  "day-number": (s) => s.day(),
  "day-ordinal": (s) => ordinal(s.day()),
  "day-pad": (s) => zeroPad(s.day()),
  date: (s) => s.date(),
  "date-ordinal": (s) => ordinal(s.date()),
  "date-pad": (s) => zeroPad(s.date()),
  month: (s) => applyCaseFormat(s.monthName()),
  "month-short": (s) => applyCaseFormat(short$1()[s.month()]),
  "month-number": (s) => s.month(),
  "month-ordinal": (s) => ordinal(s.month()),
  "month-pad": (s) => zeroPad(s.month()),
  "iso-month": (s) => zeroPad(s.month() + 1),
  //1-based months
  year: (s) => {
    let year = s.year();
    if (year > 0) {
      return year;
    }
    year = Math.abs(year);
    return year + " BC";
  },
  "year-short": (s) => {
    let year = s.year();
    if (year > 0) {
      return `'${zeroPad(year % 100)}`;
    }
    year = Math.abs(year);
    return year + " BC";
  },
  "iso-week": (s) => s.week(),
  "iso-week-pad": (s) => zeroPad(s.week()),
  "us-week": (s) => s.usWeek(),
  "us-week-pad": (s) => zeroPad(s.usWeek()),
  "iso-week-year": (s) => s.weekYear(),
  "us-week-year": (s) => s.usWeekYear(),
  // iso-8601 week date, like '2017-W14-1'
  "iso-week-date": (s) => {
    const year = s.weekYear();
    let str = zeroPad(Math.abs(year), 4);
    if (year < 0) {
      str = "-" + str;
    }
    return `${str}-W${zeroPad(s.week())}-${s.day() || 7}`;
  },
  "iso-year": (s) => {
    const year = s.year();
    if (year > 9999) {
      return "+" + zeroPad(year, 6);
    }
    const isNegative = year < 0;
    let str = zeroPad(Math.abs(year), 4);
    if (isNegative) {
      str = zeroPad(str, 6);
      str = "-" + str;
    }
    return str;
  },
  time: (s) => s.time(),
  "time-24": (s) => `${s.hour24()}:${zeroPad(s.minute())}`,
  "time-24-pad": (s) => `${zeroPad(s.hour24())}:${zeroPad(s.minute())}`,
  hour: (s) => s.hour12(),
  "hour-pad": (s) => zeroPad(s.hour12()),
  "hour-24": (s) => s.hour24(),
  "hour-24-pad": (s) => zeroPad(s.hour24()),
  minute: (s) => s.minute(),
  "minute-pad": (s) => zeroPad(s.minute()),
  second: (s) => s.second(),
  "second-pad": (s) => zeroPad(s.second()),
  millisecond: (s) => s.millisecond(),
  "millisecond-pad": (s) => zeroPad(s.millisecond(), 3),
  ampm: (s) => s.ampm(),
  AMPM: (s) => s.ampm().toUpperCase(),
  quarter: (s) => "Q" + s.quarter(),
  season: (s) => s.season(),
  era: (s) => s.era(),
  json: (s) => s.json(),
  timezone: (s) => s.timezone().name,
  "timezone-short": timezoneShort,
  offset: (s) => isoOffset$1(s),
  numeric: (s) => `${s.year()}/${zeroPad(s.month() + 1)}/${zeroPad(s.date())}`,
  // yyyy/mm/dd
  "numeric-us": (s) => `${zeroPad(s.month() + 1)}/${zeroPad(s.date())}/${s.year()}`,
  // mm/dd/yyyy
  "numeric-uk": (s) => `${zeroPad(s.date())}/${zeroPad(s.month() + 1)}/${s.year()}`,
  //dd/mm/yyyy
  "mm/dd": (s) => `${zeroPad(s.month() + 1)}/${zeroPad(s.date())}`,
  //mm/dd
  // ... https://en.wikipedia.org/wiki/ISO_8601 ;(((
  iso: (s) => {
    const year = s.format("iso-year");
    const month = zeroPad(s.month() + 1);
    const date = zeroPad(s.date());
    const hour = zeroPad(s.h24());
    const minute = zeroPad(s.minute());
    const second = zeroPad(s.second());
    const ms = zeroPad(s.millisecond(), 3);
    const offset = isoOffset$1(s);
    return `${year}-${month}-${date}T${hour}:${minute}:${second}.${ms}${offset}`;
  },
  "iso-short": (s) => {
    const month = zeroPad(s.month() + 1);
    const date = zeroPad(s.date());
    const year = padYear(s.year());
    return `${year}-${month}-${date}`;
  },
  "iso-utc": (s) => {
    return new Date(s.epoch).toISOString();
  },
  "iso-full": (s) => {
    const offset = isoOffset$1(s);
    const ms = s.millisecond();
    const fraction = ms ? "." + String(ms / 1e3).slice(2) : "";
    let iso = s.format("iso").slice(0, -(offset.length + 4)) + fraction + offset;
    const iana = s.timezone().name;
    if (iana) {
      iso += `[${iana}]`;
    }
    return iso;
  },
  sql: (s) => {
    const year = s.format("iso-year");
    const month = zeroPad(s.month() + 1);
    const date = zeroPad(s.date());
    const hour = zeroPad(s.h24());
    const minute = zeroPad(s.minute());
    const second = zeroPad(s.second());
    return `${year}-${month}-${date} ${hour}:${minute}:${second}`;
  },
  //i made these up
  nice: (s) => `${short$1()[s.month()]} ${ordinal(s.date())}, ${s.time()}`,
  "nice-24": (s) => `${short$1()[s.month()]} ${ordinal(s.date())}, ${s.hour24()}:${zeroPad(s.minute())}`,
  "nice-year": (s) => `${short$1()[s.month()]} ${ordinal(s.date())}, ${s.year()}`,
  "nice-day": (s) => `${short()[s.day()]} ${applyCaseFormat(short$1()[s.month()])} ${ordinal(s.date())}`,
  "nice-full": (s) => `${s.dayName()} ${applyCaseFormat(s.monthName())} ${ordinal(s.date())}, ${s.time()}`,
  "nice-full-24": (s) => `${s.dayName()} ${applyCaseFormat(s.monthName())} ${ordinal(
    s.date()
  )}, ${s.hour24()}:${zeroPad(s.minute())}`
};
const aliases = {
  "day-name": "day",
  "month-name": "month",
  "iso 8601": "iso",
  "iso 9075": "sql",
  "time-h24": "time-24",
  "time-12": "time",
  "time-h12": "time",
  tz: "timezone",
  iana: "timezone",
  "day-num": "day-number",
  "month-num": "month-number",
  "month-iso": "iso-month",
  "year-iso": "iso-year",
  week: "iso-week",
  "week-pad": "iso-week-pad",
  "week-year": "iso-week-year",
  "week-date": "iso-week-date",
  "nice-short": "nice",
  "nice-short-24": "nice-24",
  mdy: "numeric-us",
  dmy: "numeric-uk",
  ymd: "numeric",
  "yyyy/mm/dd": "numeric",
  "mm/dd/yyyy": "numeric-us",
  "dd/mm/yyyy": "numeric-uk",
  "little-endian": "numeric-uk",
  "big-endian": "numeric",
  "day-nice": "nice-day"
};
Object.keys(aliases).forEach((k) => format[k] = format[aliases[k]]);
const warn = (s, key) => {
  if (s.silent === false) {
    console.warn(`Spacetime: unknown format '${key}'`);
  }
};
const printFormat = (s, str = "", overrides) => {
  if (s.isValid() !== true) {
    return "";
  }
  const formats = format;
  if (formats.hasOwnProperty(str)) {
    let out = formats[str](s) ?? "";
    if (str !== "json") {
      out = String(out);
      if (str.toLowerCase() !== "ampm") {
        out = applyCaseFormat(out);
      }
    }
    return out;
  }
  if (str.indexOf("{") !== -1) {
    const sections = /\{(.[^}\r\n\u2028\u2029]*)(\})?/g;
    str = str.replace(sections, (section, fmt, closing) => {
      if (!closing) {
        return section;
      }
      fmt = fmt.trim();
      if (fmt !== "AMPM") {
        fmt = fmt.toLowerCase();
      }
      if (formats.hasOwnProperty(fmt)) {
        const out = String(formats[fmt](s));
        if (fmt.toLowerCase() !== "ampm") {
          return applyCaseFormat(out);
        }
        return out;
      }
      warn(s, fmt);
      return "";
    });
    return str;
  }
  if (str !== "") {
    warn(s, str);
  }
  return s.format("iso-short");
};

const dayPeriod = (s, flexible) => {
  const hour = s.hour();
  if (s.minute() === 0) {
    if (hour === 12) {
      return "noon";
    }
    if (hour === 0) {
      return "midnight";
    }
  }
  if (flexible === false) {
    return s.ampm().toUpperCase();
  }
  if (hour >= 17) {
    return "in the evening";
  }
  if (hour >= 12) {
    return "in the afternoon";
  }
  if (hour >= 4) {
    return "in the morning";
  }
  return "at night";
};
const pattern = (str) => (s, fmt) => fmt(s, str);
const ordinalDate = (prefix) => (s, fmt) => fmt(s, prefix) + ordinal(s.date()) + ", " + s.year();
const zoneAbbr = (str) => (s, fmt) => fmt(s, str) + " " + s.format("{timezone-short}");
const joins = [", ", ", ", " at ", " at "];
const join = (date, time, i) => (s, fmt) => date(s, fmt) + joins[i] + time(s, fmt);
const dateFns = {
  dates: [pattern("MM/dd/yyyy"), pattern("MMM d, yyyy"), ordinalDate("MMMM "), ordinalDate("EEEE, MMMM ")],
  times: [pattern("h:mm a"), pattern("h:mm:ss a"), pattern("h:mm:ss a O"), pattern("h:mm:ss a OOOO")]
};
const luxon = {
  dates: [pattern("M/d/yyyy"), pattern("MMM d, yyyy"), pattern("MMMM d, yyyy"), pattern("EEEE, MMMM d, yyyy")],
  times: [pattern("h:mm a"), pattern("h:mm a"), zoneAbbr("h:mm a"), zoneAbbr("h:mm a")],
  seconds: [pattern("h:mm:ss a"), pattern("h:mm:ss a"), zoneAbbr("h:mm:ss a"), zoneAbbr("h:mm:ss a")]
};
const luxonTimes = [pattern("h:mm a"), pattern("h:mm:ss a"), zoneAbbr("h:mm:ss a"), zoneAbbr("h:mm:ss a")];
const presets = {};
for (let i = 0; i < 4; i += 1) {
  const P = "P".repeat(i + 1);
  presets[P] = dateFns.dates[i];
  presets["p".repeat(i + 1)] = dateFns.times[i];
  for (let o = 0; o < 4; o += 1) {
    presets[P + "p".repeat(o + 1)] = join(dateFns.dates[i], dateFns.times[o], i);
  }
  presets["f".repeat(i + 1)] = join(luxon.dates[i], luxon.times[i], i);
  presets["F".repeat(i + 1)] = join(luxon.dates[i], luxon.seconds[i], i);
  presets["t".repeat(i + 1)] = luxonTimes[i];
}

const fraction = (s, n) => {
  return zeroPad(s.millisecond(), 3).padEnd(n, "0").slice(0, n);
};
const isoOffset = (s, delimiter, useZ) => {
  const offset = s.timezone().current.offset;
  if (useZ && !offset) {
    return "Z";
  }
  return formatTimezone(offset, delimiter);
};
const gmtOffset = (s, long) => {
  const offset = s.timezone().current.offset;
  if (!offset) {
    return "GMT";
  }
  if (long) {
    return "GMT" + formatTimezone(offset, ":");
  }
  const str = formatTimezone(offset, ":");
  const hours = String(Number(str.slice(1, 3)));
  const minutes = str.slice(4) === "00" ? "" : str.slice(3);
  return "GMT" + str[0] + hours + minutes;
};
const eraName = (s) => {
  if (s.era() === "AD") {
    return "Anno Domini";
  }
  return "Before Christ";
};
const signedPad = (year, n) => {
  if (year < 0) {
    return "-" + zeroPad(Math.abs(year), n);
  }
  return zeroPad(year, n);
};
const yearWidth = (s, n) => signedPad(s.year(), n);
const mapping = {
  G: (s) => s.era(),
  GG: (s) => s.era(),
  GGG: (s) => s.era(),
  GGGG: (s) => eraName(s),
  GGGGG: (s) => s.era()[0],
  //year
  y: (s) => s.year(),
  yy: (s) => {
    return zeroPad(Math.abs(s.year()) % 100);
  },
  yyy: (s) => yearWidth(s, 3),
  yyyy: (s) => yearWidth(s, 4),
  yyyyy: (s) => yearWidth(s, 5),
  yyyyyy: (s) => yearWidth(s, 6),
  // iso week-year, like date-fns R and luxon kkkk - date-fns pads R but never truncates it
  R: (s) => s.weekYear(),
  RR: (s) => signedPad(s.weekYear(), 2),
  RRR: (s) => signedPad(s.weekYear(), 3),
  RRRR: (s) => signedPad(s.weekYear(), 4),
  kkkk: (s) => signedPad(s.weekYear(), 4),
  // us week-year, like moment gggg and luxon ii
  gg: (s) => zeroPad(Math.abs(s.usWeekYear()) % 100),
  gggg: (s) => s.usWeekYear(),
  ii: (s) => zeroPad(Math.abs(s.usWeekYear()) % 100),
  //quarter
  Q: (s) => s.quarter(),
  QQ: (s) => s.quarter(),
  QQQ: (s) => "Q" + s.quarter(),
  QQQQ: (s) => ordinal(s.quarter()) + " quarter",
  QQQQQ: (s) => s.quarter(),
  //month
  M: (s) => s.month() + 1,
  MM: (s) => zeroPad(s.month() + 1),
  MMM: (s) => s.format("month-short"),
  MMMM: (s) => s.format("month"),
  MMMMM: (s) => s.format("month")[0],
  //week of year, like moment
  w: (s) => s.usWeek(),
  ww: (s) => zeroPad(s.usWeek()),
  //iso week
  W: (s) => s.week(),
  WW: (s) => zeroPad(s.week()),
  // date-fns calls the iso week I, luxon calls the local week n
  I: (s) => s.week(),
  II: (s) => zeroPad(s.week()),
  n: (s) => s.usWeek(),
  nn: (s) => zeroPad(s.usWeek()),
  //date of month
  d: (s) => s.date(),
  dd: (s) => zeroPad(s.date()),
  // moment-style weekday names
  ddd: (s) => s.format("day-short"),
  dddd: (s) => s.format("day"),
  //date of year
  D: (s) => s.dayOfYear(),
  DD: (s) => zeroPad(s.dayOfYear()),
  DDD: (s) => zeroPad(s.dayOfYear(), 3),
  DDDD: (s) => zeroPad(s.dayOfYear(), 3),
  // g: (s) => {},//modified julian day
  //day
  E: (s) => s.format("day-short"),
  EE: (s) => s.format("day-short"),
  EEE: (s) => s.format("day-short"),
  EEEE: (s) => s.format("day"),
  EEEEE: (s) => s.format("day")[0],
  EEEEEE: (s) => s.format("day").slice(0, 2),
  e: (s) => s.day(),
  ee: (s) => s.day(),
  eee: (s) => s.format("day-short"),
  eeee: (s) => s.format("day"),
  eeeee: (s) => s.format("day")[0],
  eeeeee: (s) => s.format("day").slice(0, 2),
  // iso weekday number, monday is 1 and sunday is 7 - ii is the luxon week-year, above
  i: (s) => s.day() || 7,
  iii: (s) => s.format("day-short"),
  iiii: (s) => s.format("day"),
  iiiii: (s) => s.format("day")[0],
  iiiiii: (s) => s.format("day").slice(0, 2),
  //am/pm
  a: (s) => s.ampm().toUpperCase(),
  aa: (s) => s.ampm().toUpperCase(),
  aaa: (s) => s.ampm().toUpperCase(),
  aaaa: (s) => s.ampm().toUpperCase(),
  aaaaa: (s) => s.ampm()[0],
  // day periods - 'noon', 'midnight', or 'in the afternoon'
  //hour
  h: (s) => s.h12(),
  hh: (s) => zeroPad(s.h12()),
  H: (s) => s.hour(),
  HH: (s) => zeroPad(s.hour()),
  //hour 1-24 (midnight is 24)
  k: (s) => s.hour() || 24,
  kk: (s) => zeroPad(s.hour() || 24),
  //hour 0-11 (noon is 0)
  K: (s) => s.hour() % 12,
  KK: (s) => zeroPad(s.hour() % 12),
  // j: (s) => {},//weird hour format
  m: (s) => s.minute(),
  mm: (s) => zeroPad(s.minute()),
  s: (s) => s.second(),
  ss: (s) => zeroPad(s.second()),
  //fraction of a second, truncated to the number of letters
  S: (s) => fraction(s, 1),
  SS: (s) => fraction(s, 2),
  SSS: (s) => fraction(s, 3),
  SSSS: (s) => fraction(s, 4),
  //milliseconds in the day
  A: (s) => ((s.hour() * 60 + s.minute()) * 60 + s.second()) * 1e3 + s.millisecond(),
  //timezone
  z: (s) => s.timezone().name,
  zz: (s) => s.timezone().name,
  zzz: (s) => s.timezone().name,
  zzzz: (s) => s.timezone().name,
  Z: (s) => formatTimezone(s.timezone().current.offset),
  ZZ: (s) => formatTimezone(s.timezone().current.offset),
  ZZZ: (s) => formatTimezone(s.timezone().current.offset),
  ZZZZ: (s) => formatTimezone(s.timezone().current.offset, ":"),
  //single X and x are epochs, like moment
  X: (s) => Math.floor(s.epoch / 1e3),
  x: (s) => s.epoch,
  //repeated X and x are iso offsets, like the unicode spec - 'Z' for utc, or never
  XX: (s) => isoOffset(s, "", true),
  XXX: (s) => isoOffset(s, ":", true),
  xx: (s) => isoOffset(s, "", false),
  xxx: (s) => isoOffset(s, ":", false),
  // offsets with seconds are the same as without
  XXXX: (s) => isoOffset(s, "", true),
  XXXXX: (s) => isoOffset(s, ":", true),
  xxxx: (s) => isoOffset(s, "", false),
  xxxxx: (s) => isoOffset(s, ":", false),
  //localized gmt offset
  O: (s) => gmtOffset(s, false),
  OOOO: (s) => gmtOffset(s, true)
};
const addAlias = (char, to, n) => {
  let name = char;
  let toName = to;
  for (let i = 0; i < n; i += 1) {
    mapping[name] = mapping[toName];
    name += char;
    toName += to;
  }
};
addAlias("q", "Q", 5);
addAlias("N", "G", 5);
addAlias("L", "M", 5);
addAlias("Y", "y", 6);
addAlias("c", "e", 6);
addAlias("v", "z", 4);
addAlias("V", "Z", 4);
for (let i = 1; i <= 4; i += 1) {
  mapping["b".repeat(i)] = (s) => dayPeriod(s, false);
  mapping["B".repeat(i)] = (s) => dayPeriod(s, true);
}
for (let i = 1; i <= 6; i += 1) {
  mapping["u".repeat(i)] = (s) => yearWidth(s, i);
}
for (let i = 5; i <= 9; i += 1) {
  mapping["S".repeat(i)] = (s) => fraction(s, i);
}
const escapeChars = function(arr) {
  for (let i = 0; i < arr.length; i += 1) {
    if (arr[i] === `'`) {
      for (let o = i + 1; o < arr.length; o += 1) {
        if (arr[o]) {
          arr[i] += arr[o];
        }
        if (arr[o] === `'` && o > i + 1 && arr[o + 1] === `'`) {
          arr[o] = null;
          arr[o + 1] = null;
          o += 1;
          continue;
        }
        if (arr[o] === `'`) {
          arr[o] = null;
          break;
        }
        arr[o] = null;
      }
    }
  }
  return arr.filter((ch) => ch);
};
const combineRepeated = function(arr) {
  for (let i = 0; i < arr.length; i += 1) {
    const c = arr[i];
    if (c === null) {
      continue;
    }
    for (let o = i + 1; o < arr.length; o += 1) {
      if (arr[o] === c) {
        arr[i] += arr[o];
        arr[o] = null;
      } else {
        break;
      }
    }
  }
  arr = arr.filter((ch) => ch);
  arr = arr.map((str) => {
    if (str === `''`) {
      str = `'`;
    }
    return str;
  });
  for (let i = 0; i < arr.length - 1; i += 1) {
    if (/^P+$/.test(arr[i]) && /^p+$/.test(arr[i + 1])) {
      arr[i] += arr[i + 1];
      arr.splice(i + 1, 1);
    }
  }
  return arr;
};
const unixFmt = (s, str) => {
  let arr = str.split("");
  arr = escapeChars(arr);
  arr = combineRepeated(arr);
  return arr.reduce((txt, c, i) => {
    if (c === "o" && i > 0 && mapping[arr[i - 1]] !== void 0) {
      const prev = String(mapping[arr[i - 1]](s) ?? "");
      const num = Number(prev);
      if (prev !== "" && Number.isInteger(num)) {
        return txt + ordinal(num).slice(String(num).length);
      }
    }
    if (mapping[c] !== void 0) {
      txt += mapping[c](s) ?? "";
    } else {
      if (/^'.+'$/.test(c)) {
        c = c.slice(1, -1);
      }
      txt += c;
    }
    return txt;
  }, "");
};
Object.keys(presets).forEach((k) => {
  mapping[k] = (s) => presets[k](s, unixFmt);
});

const north = [
  ["spring", 2, 1],
  ["summer", 5, 1],
  ["fall", 8, 1],
  ["autumn", 8, 1],
  ["winter", 11, 1]
  //dec 1
];
const south = [
  ["fall", 2, 1],
  ["autumn", 2, 1],
  ["winter", 5, 1],
  ["spring", 8, 1],
  ["summer", 11, 1]
  //dec 1
];
const seasons = { north, south };

const quarters = [
  null,
  [0, 1],
  //jan 1
  [3, 1],
  //apr 1
  [6, 1],
  //july 1
  [9, 1]
  //oct 1
];

const ceil = (s, unit) => {
  const lower = s.startOf(unit);
  if (!s.isValid() || lower.epoch === s.epoch) {
    return lower;
  }
  let upper = lower;
  for (let i = 1; i <= 3 && upper.epoch <= s.epoch; i += 1) {
    upper = lower.add(i, unit).startOf(unit);
  }
  return upper.epoch > s.epoch ? upper : lower.add(1, unit);
};

const firstMidnight = (s) => {
  const dayBefore = s.clone();
  dayBefore.epoch -= ms.day;
  const shift = quickOffset(dayBefore) - quickOffset(s);
  if (shift > 0) {
    const earlier = s.clone();
    earlier.epoch -= Math.round(shift * ms.hour);
    if (earlier.date() === s.date() && earlier.hour() === s.hour() && earlier.minute() === s.minute()) {
      return earlier;
    }
  }
  return s;
};
const startsAtMidnight = /* @__PURE__ */ new Set(["day", "week", "month", "quarter", "season", "year"]);
const units$4 = {
  second: (s) => {
    walkTo(s, {
      millisecond: 0
    });
    return s;
  },
  minute: (s) => {
    walkTo(s, {
      second: 0,
      millisecond: 0
    });
    return s;
  },
  quarterhour: (s) => {
    const minute = s.minutes();
    if (minute >= 45) {
      s = s.minutes(45);
    } else if (minute >= 30) {
      s = s.minutes(30);
    } else if (minute >= 15) {
      s = s.minutes(15);
    } else {
      s = s.minutes(0);
    }
    walkTo(s, {
      second: 0,
      millisecond: 0
    });
    return s;
  },
  hour: (s) => {
    walkTo(s, {
      minute: 0,
      second: 0,
      millisecond: 0
    });
    return s;
  },
  day: (s) => {
    walkTo(s, {
      hour: 0,
      minute: 0,
      second: 0,
      millisecond: 0
    });
    return firstMidnight(s);
  },
  week: (s) => {
    const original = s.clone();
    s = s.day(s._weekStart);
    if (s.isAfter(original)) {
      s = s.subtract(1, "week");
    }
    walkTo(s, {
      hour: 0,
      minute: 0,
      second: 0,
      millisecond: 0
    });
    return firstMidnight(s);
  },
  month: (s) => {
    walkTo(s, {
      date: 1,
      hour: 0,
      minute: 0,
      second: 0,
      millisecond: 0
    });
    return firstMidnight(s);
  },
  quarter: (s) => {
    const q = s.quarter();
    if (quarters[q]) {
      walkTo(s, {
        month: quarters[q][0],
        date: quarters[q][1],
        hour: 0,
        minute: 0,
        second: 0,
        millisecond: 0
      });
    }
    return firstMidnight(s);
  },
  season: (s) => {
    const current = s.season();
    let hem = "north";
    if (s.hemisphere() === "South") {
      hem = "south";
    }
    for (let i = 0; i < seasons[hem].length; i++) {
      if (seasons[hem][i][0] === current) {
        let year = s.year();
        if (seasons[hem][i][1] === 11 && s.month() < 3) {
          year -= 1;
        }
        walkTo(s, {
          year,
          month: seasons[hem][i][1],
          date: seasons[hem][i][2],
          hour: 0,
          minute: 0,
          second: 0,
          millisecond: 0
        });
        return firstMidnight(s);
      }
    }
    return s;
  },
  year: (s) => {
    walkTo(s, {
      month: 0,
      date: 1,
      hour: 0,
      minute: 0,
      second: 0,
      millisecond: 0
    });
    return firstMidnight(s);
  },
  decade: (s) => {
    s = s.startOf("year");
    const year = s.year();
    const decade = Math.floor(year / 10) * 10;
    s = s.year(decade);
    return s;
  },
  century: (s) => {
    s = s.startOf("year");
    const year = s.year();
    const decade = Math.trunc(year / 100) * 100;
    s = s.year(decade);
    return s;
  },
  date: (s) => {
    walkTo(s, {
      hour: 0,
      minute: 0,
      second: 0,
      millisecond: 0
    });
    return firstMidnight(s);
  }
};
const startOf = (a, unit) => {
  let s = a.clone();
  if (!s.isValid()) {
    return s;
  }
  const name = normalize$2(unit);
  if (Object.prototype.hasOwnProperty.call(units$4, name)) {
    return units$4[name](s);
  }
  if (name === "summer" || name === "winter") {
    s = s.season(name);
    return units$4.season(s);
  }
  return s;
};
const endOf = (a, unit) => {
  let s = a.clone();
  if (!s.isValid()) {
    return s;
  }
  unit = normalize$2(unit);
  if (Object.prototype.hasOwnProperty.call(units$4, unit)) {
    s = units$4[unit](s);
    if (unit === "hour") {
      s = ceil(s.add(1, "millisecond"), unit);
    } else {
      s = s.add(1, unit);
    }
    if (unit === "date") {
      s = units$4.date(s);
    } else if (startsAtMidnight.has(unit)) {
      s = firstMidnight(s);
    }
    s = s.subtract(1, "millisecond");
    return s;
  }
  return s;
};
const bounds = (a, unit) => {
  const name = normalize$2(unit);
  if (!a.isValid() || !Object.prototype.hasOwnProperty.call(units$4, name)) {
    return [startOf(a, unit), endOf(a, unit)];
  }
  const start = units$4[name](a.clone());
  let end = name === "hour" ? ceil(start.add(1, "millisecond"), name) : start.add(1, name);
  if (name === "date") {
    end = units$4.date(end);
  } else if (startsAtMidnight.has(name)) {
    end = firstMidnight(end);
  }
  end.epoch -= 1;
  return [start, end];
};

const units$3 = ["century", "decade", "year", "season", "quarter", "month", "week", "day", "quarterHour", "hour", "minute"];
const yearSpans = { decade: 10, century: 100 };
const toPercent = (s, start, end) => {
  const duration = end.epoch - start.epoch;
  const percent = (s.epoch - start.epoch) / duration;
  return parseFloat(percent.toFixed(2));
};
const doUnit = function(s, k) {
  const [start, end] = bounds(s, k);
  return toPercent(s, start, end);
};
const doYears = function(s, size, yearStart) {
  const round = size === 10 ? Math.floor : Math.trunc;
  const first = round(yearStart.year() / size) * size;
  const start = yearStart.year(first);
  const end = start.year(first + size);
  end.epoch -= 1;
  return toPercent(s, start, end);
};
const progress = (s, unit) => {
  if (unit) {
    unit = normalize$2(unit);
    if (yearSpans[unit] && s.isValid()) {
      return doYears(s, yearSpans[unit], s.startOf("year"));
    }
    return doUnit(s, unit);
  }
  const obj = {};
  const yearStart = s.startOf("year");
  units$3.forEach((k) => {
    obj[k] = yearSpans[k] && s.isValid() ? doYears(s, yearSpans[k], yearStart) : doUnit(s, k);
  });
  return obj;
};

const units$2 = ["century", "decade", "year", "season", "quarter", "month", "week", "date", "quarterhour", "hour", "minute"];
const nearest = (s, unit) => {
  unit = normalize$2(unit);
  if (!units$2.includes(unit)) {
    if (s.silent === false) {
      console.warn("no known unit '" + unit + "'");
    }
    return s;
  }
  const lower = s.startOf(unit);
  const upper = ceil(s, unit);
  if (s.epoch - lower.epoch > upper.epoch - s.epoch) {
    return upper;
  }
  return lower;
};

const diffOne = (a, b, unit, from = 0) => {
  let i = from;
  let next = a.add(i, unit);
  while (next.isBefore(b)) {
    i += 1;
    next = a.add(i, unit);
  }
  while (i > 0 && next.isAfter(b)) {
    i -= 1;
    next = a.add(i, unit);
  }
  return i;
};

const fastYear = (a, b) => {
  let years = b.year() - a.year();
  if (a.add(years, "year").isAfter(b)) {
    years -= 1;
  }
  return years;
};
const diff = function(a, b) {
  const msDiff = b.epoch - a.epoch;
  const obj = {
    milliseconds: msDiff,
    seconds: Math.trunc(msDiff / 1e3)
  };
  obj.minutes = Math.trunc(obj.seconds / 60);
  obj.hours = Math.trunc(obj.minutes / 60);
  obj.years = fastYear(a, b);
  obj.months = diffOne(a, b, "month", obj.years * 12);
  obj.years = Math.trunc(obj.months / 12);
  obj.quarters = obj.years * 4;
  obj.quarters += Math.trunc(obj.months % 12 / 3);
  obj.weeks = diffOne(a, b, "week", obj.years * 52);
  obj.days = diffOne(a, b, "day", obj.weeks * 7);
  return obj;
};

const reverseDiff = function(obj) {
  Object.keys(obj).forEach((k) => {
    obj[k] *= -1;
  });
  return obj;
};
const scales = {
  seasons: ["months", 3],
  decades: ["years", 10],
  centurys: ["years", 100]
};
function main$1(a, d, unit) {
  let b = beADate(d, a);
  let reversed = false;
  if (a.isAfter(b)) {
    const tmp = a;
    a = b;
    b = tmp;
    reversed = true;
  }
  let obj = diff(a, b);
  if (reversed) {
    obj = reverseDiff(obj);
  }
  if (unit) {
    unit = normalize$2(unit);
    if (/s$/.test(unit) !== true) {
      unit += "s";
    }
    if (unit === "dates") {
      unit = "days";
    }
    if (Object.prototype.hasOwnProperty.call(scales, unit)) {
      const [base, size] = scales[unit];
      return Math.trunc(obj[base] / size) || 0;
    }
    return obj[unit];
  }
  return obj;
}

const fmt = (n) => Math.abs(n) || 0;
const toISO = function(diff) {
  let iso = "P";
  iso += fmt(diff.years) + "Y";
  iso += fmt(diff.months) + "M";
  iso += fmt(diff.days) + "DT";
  iso += fmt(diff.hours) + "H";
  iso += fmt(diff.minutes) + "M";
  iso += fmt(diff.seconds) + "S";
  return iso;
};

function getDiff(a, b) {
  const isBefore = a.isBefore(b);
  const later = isBefore ? b : a;
  let earlier = isBefore ? a : b;
  earlier = earlier.clone();
  const diff = {
    years: 0,
    months: 0,
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  };
  Object.keys(diff).forEach((unit) => {
    if (earlier.isSame(later, unit)) {
      return;
    }
    let max = earlier.diff(later, unit);
    let next = earlier.add(max, unit);
    if (next.isAfter(later)) {
      max -= 1;
      next = earlier.add(max, unit);
    }
    earlier = next;
    diff[unit] = max;
  });
  if (diff.months >= 12) {
    diff.years += Math.trunc(diff.months / 12);
    diff.months = diff.months % 12;
  }
  if (isBefore) {
    Object.keys(diff).forEach((u) => {
      if (diff[u] !== 0) {
        diff[u] *= -1;
      }
    });
  }
  return diff;
}

let units$1 = {
  second: "second",
  seconds: "seconds",
  minute: "minute",
  minutes: "minutes",
  hour: "hour",
  hours: "hours",
  day: "day",
  days: "days",
  month: "month",
  months: "months",
  year: "year",
  years: "years"
};
function unitsString(unit) {
  return units$1[unit] || "";
}
function set$2(i18n = {}) {
  units$1 = {
    second: i18n.second || units$1.second,
    seconds: i18n.seconds || units$1.seconds,
    minute: i18n.minute || units$1.minute,
    minutes: i18n.minutes || units$1.minutes,
    hour: i18n.hour || units$1.hour,
    hours: i18n.hours || units$1.hours,
    day: i18n.day || units$1.day,
    days: i18n.days || units$1.days,
    month: i18n.month || units$1.month,
    months: i18n.months || units$1.months,
    year: i18n.year || units$1.year,
    years: i18n.years || units$1.years
  };
}

let past = "past";
let future = "future";
let present = "present";
let now$1 = "now";
let almost = "almost";
let over = "over";
let pastDistance = (value) => `${value} ago`;
let futureDistance = (value) => `in ${value}`;
function pastDistanceString(value) {
  return pastDistance(value);
}
function futureDistanceString(value) {
  return futureDistance(value);
}
function pastString() {
  return past;
}
function futureString() {
  return future;
}
function presentString() {
  return present;
}
function nowString() {
  return now$1;
}
function almostString() {
  return almost;
}
function overString() {
  return over;
}
function set$1(i18n) {
  pastDistance = i18n.pastDistance || pastDistance;
  futureDistance = i18n.futureDistance || futureDistance;
  past = i18n.past || past;
  future = i18n.future || future;
  present = i18n.present || present;
  now$1 = i18n.now || now$1;
  almost = i18n.almost || almost;
  over = i18n.over || over;
}

const qualifiers = {
  months: {
    almost: 10,
    over: 4
  },
  days: {
    almost: 25,
    over: 10
  },
  hours: {
    almost: 20,
    over: 8
  },
  minutes: {
    almost: 50,
    over: 20
  },
  seconds: {
    almost: 50,
    over: 20
  }
};
function pluralize(value, unit) {
  if (value === 1) {
    return value + " " + unitsString(unit.slice(0, -1));
  }
  return value + " " + unitsString(unit);
}
const toSoft = function(diff) {
  let rounded = null;
  let qualified = null;
  const abbreviated = [];
  const englishValues = [];
  Object.keys(diff).forEach((unit, i, units) => {
    const value = Math.abs(diff[unit]);
    if (value === 0) {
      return;
    }
    abbreviated.push(value + unit[0]);
    const englishValue = pluralize(value, unit);
    englishValues.push(englishValue);
    if (!rounded) {
      rounded = englishValue;
      qualified = englishValue;
      if (i > 4) {
        return;
      }
      const nextUnit = units[i + 1];
      const nextValue = Math.abs(diff[nextUnit]);
      if (nextValue > qualifiers[nextUnit].almost) {
        rounded = pluralize(value + 1, unit);
        qualified = almostString() + " " + rounded;
      } else if (nextValue > qualifiers[nextUnit].over) {
        qualified = overString() + " " + englishValue;
      }
    }
  });
  return { qualified, rounded, abbreviated, englishValues };
};

const since = (start, input) => {
  const end = beADate(input, start);
  const diff = getDiff(start, end);
  const isNow = Object.values(diff).every((v) => !v);
  if (isNow === true) {
    return {
      diff,
      rounded: nowString(),
      qualified: nowString(),
      precise: nowString(),
      abbreviated: [],
      iso: "P0Y0M0DT0H0M0S",
      direction: presentString()
    };
  }
  let precise;
  let direction = futureString();
  let { rounded, qualified } = toSoft(diff);
  const { englishValues, abbreviated } = toSoft(diff);
  precise = englishValues.splice(0, 2).join(", ");
  if (start.isAfter(end) === true) {
    rounded = pastDistanceString(rounded);
    qualified = pastDistanceString(qualified);
    precise = pastDistanceString(precise);
    direction = pastString();
  } else {
    rounded = futureDistanceString(rounded);
    qualified = futureDistanceString(qualified);
    precise = futureDistanceString(precise);
  }
  const iso = toISO(diff);
  return {
    diff,
    rounded,
    qualified,
    precise,
    abbreviated,
    iso,
    direction
  };
};

const isDay = function(unit) {
  if (short().find((s) => s === unit)) {
    return true;
  }
  if (long().find((s) => s === unit)) {
    return true;
  }
  return false;
};
const every = function(start, unit, to, stepCount = 1) {
  if (!unit || !to && to !== 0 || !Number.isInteger(stepCount) || stepCount <= 0) {
    return [];
  }
  unit = normalize$2(unit);
  let end = start.clone().set(to);
  if (!start.isValid() || !end.isValid()) {
    return [];
  }
  if (start.isAfter(end)) {
    const tmp = start;
    start = end;
    end = tmp;
  }
  if (start.diff(end, unit) < stepCount) {
    return [];
  }
  let d = start.clone();
  if (isDay(unit)) {
    d = d.next(unit);
    unit = "week";
  } else {
    const first = d.startOf(unit);
    if (first.isBefore(start)) {
      d = d.next(unit);
    }
  }
  const result = [];
  for (; d.isBefore(end); ) {
    result.push(d);
    const next = d.add(stepCount, unit);
    if (!next.isValid() || next.epoch <= d.epoch) {
      break;
    }
    d = next;
  }
  return result;
};

const titleCase = (str) => {
  str = str[0].toUpperCase() + str.slice(1);
  str = str.replace(/[/_-]([a-z])/gi, (s) => {
    return s.toUpperCase();
  });
  str = str.replace(/_(of|es)_/i, (s) => s.toLowerCase());
  str = str.replace(/\/gmt/i, "/GMT");
  str = str.replace(/\/utc/i, "/UTC");
  str = str.replace(/\/Dumontdurville$/i, "/DumontDUrville");
  str = str.replace(/\/Mcmurdo$/i, "/McMurdo");
  str = str.replace(/\/Port-au-prince$/i, "/Port-au-Prince");
  if (str === "Utc") {
    str = "UTC";
  }
  return str;
};

const timezone = (s) => {
  const zones = s.timezones;
  let tz = s.tz;
  if (zones.hasOwnProperty(tz) === false) {
    tz = lookupTz(s.tz, zones);
  }
  const found = zones[tz] || fixedZone(tz);
  const result = {
    name: titleCase(tz),
    hasDst: Boolean(found.dst),
    default_offset: found.offset,
    //do north-hemisphere version as default (sorry!)
    hemisphere: found.hem === "s" ? "South" : "North",
    current: { offset: found.offset, isDST: false }
  };
  if (result.hasDst) {
    const [start = "", back = ""] = found.dst.split("->");
    result.change = { start, back };
  }
  const summer = found.offset;
  let winter = summer;
  const dstShift$1 = dstShift(tz);
  if (result.hasDst === true) {
    if (result.hemisphere === "North") {
      winter = summer - dstShift$1;
    } else {
      winter = found.offset + dstShift$1;
    }
  }
  if (result.hasDst === false) {
    result.current.offset = summer;
    result.current.isDST = false;
  } else if (inSummerTime(s.epoch, result.change.start, result.change.back, summer, winter) === true) {
    result.current.offset = summer;
    result.current.isDST = result.hemisphere === "North";
  } else {
    result.current.offset = winter;
    result.current.isDST = result.hemisphere === "South";
  }
  return result;
};

const units = ["century", "decade", "year", "month", "date", "day", "hour", "minute", "second", "millisecond"];
function diffMethod(d, unit) {
  return main$1(this, d, unit);
}
function timezoneMethod(tz) {
  if (tz !== void 0) {
    const json = { ...this.json(), timezone: tz };
    return this.set(json, tz);
  }
  return timezone(this);
}
const methods$8 = {
  set: function(input, tz) {
    const s = this.clone();
    if (tz) {
      s.tz = lookupTz(tz, s.timezones);
    }
    return parseInput(s, input, tz || null);
  },
  timezone: timezoneMethod,
  isDST: function() {
    return timezone(this).current.isDST;
  },
  hasDST: function() {
    return timezone(this).hasDst;
  },
  offset: function() {
    return Math.round(timezone(this).current.offset * 60);
  },
  hemisphere: function() {
    return timezone(this).hemisphere;
  },
  format: function(fmt) {
    return printFormat(this, fmt);
  },
  unixFmt: function(fmt) {
    return unixFmt(this, fmt);
  },
  startOf: function(unit) {
    return startOf(this, unit);
  },
  endOf: function(unit) {
    return endOf(this, unit);
  },
  leapYear: function() {
    const year = this.year();
    return isLeapYear(year);
  },
  progress: function(unit) {
    return progress(this, unit);
  },
  nearest: function(unit) {
    return nearest(this, unit);
  },
  // round up to the next boundary, unless we're already on one
  ceil: function(unit) {
    return ceil(this, unit);
  },
  diff: diffMethod,
  since: function(d) {
    if (!d && d !== 0) {
      d = this.clone().set();
    }
    return since(this, d);
  },
  next: function(unit) {
    if (normalize$2(unit) === "hour") {
      return ceil(this.add(1, "millisecond"), unit);
    }
    const s = this.add(1, unit);
    return s.startOf(unit);
  },
  //the start of the previous year/week/century
  last: function(unit) {
    const s = this.subtract(1, unit).startOf(unit);
    if (normalize$2(unit) === "hour") {
      const start = this.startOf(unit);
      if (s.epoch >= start.epoch) {
        return start.subtract(1, "millisecond").startOf(unit);
      }
      const after = s.next(unit);
      if (after.epoch < start.epoch) {
        return after;
      }
    }
    return s;
  },
  isValid: function() {
    if (!this.epoch && this.epoch !== 0) {
      return false;
    }
    return Number.isFinite(this.epoch) && !isNaN(new Date(this.epoch).getTime());
  },
  //travel to this timezone
  goto: function(tz) {
    const s = this.clone();
    s.tz = lookupTz(tz, s.timezones);
    return s;
  },
  //get each week/month/day between a -> b
  every: function(unit, to, stepCount) {
    if (typeof unit === "object" && typeof to === "string") {
      const tmp = to;
      to = unit;
      unit = tmp;
    }
    return every(this, unit, to, stepCount);
  },
  isAwake: function() {
    const hour = this.hour();
    if (hour < 8 || hour > 22) {
      return false;
    }
    return true;
  },
  isAsleep: function() {
    return !this.isAwake();
  },
  daysInMonth: function() {
    switch (this.month()) {
      case 0:
        return 31;
      case 1:
        return this.leapYear() ? 29 : 28;
      case 2:
        return 31;
      case 3:
        return 30;
      case 4:
        return 31;
      case 5:
        return 30;
      case 6:
        return 31;
      case 7:
        return 31;
      case 8:
        return 30;
      case 9:
        return 31;
      case 10:
        return 30;
      case 11:
        return 31;
      default:
        throw new Error("Invalid Month state.");
    }
  },
  //pretty-printing
  log: function() {
    console.log("\n" + printFormat(this, "nice-short"));
    return this;
  },
  logYear: function() {
    console.log("\n" + printFormat(this, "full-short"));
    return this;
  },
  json: function(input) {
    if (input !== void 0) {
      let s = this.clone();
      if (input.timezone) {
        s.tz = lookupTz(String(input.timezone), s.timezones);
      }
      for (let i = 0; i < units.length; i++) {
        const unit = units[i];
        if (input[unit] !== void 0) {
          s = s[unit].call(s, input[unit]);
        }
      }
      return s;
    }
    const obj = {};
    units.forEach((unit) => {
      obj[unit] = isUnitKey(unit) ? getUnit(this, unit) : this[unit]();
    });
    obj.offset = this.timezone().current.offset;
    obj.timezone = this.tz;
    return obj;
  },
  debug: function() {
    const tz = this.timezone();
    let date = this.format("MM") + " " + this.format("date-ordinal") + " " + this.year();
    date += "\n     - " + this.format("time");
    console.log("\n\n", date + "\n     - " + tz.name + " (" + tz.current.offset + ")");
    return this;
  },
  //alias of 'since' but opposite - like moment.js
  from: function(d) {
    const other = this.clone().set(d);
    return other.since(this);
  },
  fromNow: function() {
    const d = this.clone().set(Date.now());
    return d.since(this);
  },
  weekStart: function(input) {
    if (typeof input === "number") {
      this._weekStart = input;
      return this;
    }
    if (typeof input === "string") {
      input = input.toLowerCase().trim();
      let num = short().indexOf(input);
      if (num === -1) {
        num = long().indexOf(input);
      }
      if (num === -1) {
        num = 1;
      }
      this._weekStart = num;
    } else {
      console.warn("Spacetime Error: Cannot understand .weekStart() input:", input);
    }
    return this;
  }
};
var methods$7 = {
  ...methods$8,
  // aliases
  inDST: methods$8.isDST,
  round: methods$8.nearest,
  floor: methods$8.startOf,
  each: methods$8.every
};

const getMonthLength = function(month, year) {
  if (month === 1 && isLeapYear(year)) {
    return 29;
  }
  return monthLengths[month];
};
const rollMonth = (want, old) => {
  if (want.month > 0) {
    const years = Math.trunc(want.month / 12);
    want.year = old.year() + years;
    want.month = want.month % 12;
  } else if (want.month < 0) {
    const m = Math.abs(want.month);
    let years = Math.trunc(m / 12);
    if (m % 12 !== 0) {
      years += 1;
    }
    want.year = old.year() - years;
    want.month = want.month % 12;
    want.month = want.month + 12;
    if (want.month === 12) {
      want.month = 0;
    }
  }
  return want;
};
const rollDaysDown = (want, old, sum) => {
  want.year = old.year();
  want.month = old.month();
  const date = old.date();
  want.date = date - Math.abs(sum);
  while (want.date < 1) {
    want.month -= 1;
    if (want.month < 0) {
      want.month = 11;
      want.year -= 1;
    }
    const max = getMonthLength(want.month, want.year);
    want.date += max;
  }
  return want;
};
const rollDaysUp = (want, old, sum) => {
  let year = old.year();
  let month = old.month();
  let max = getMonthLength(month, year);
  while (sum > max) {
    sum -= max;
    month += 1;
    if (month >= 12) {
      month -= 12;
      year += 1;
    }
    max = getMonthLength(month, year);
  }
  want.month = month;
  want.date = sum;
  return want;
};
const months = rollMonth;
const days = rollDaysUp;
const daysBack = rollDaysDown;

const validate = (n) => {
  if (typeof n === "string") {
    n = parseInt(n, 10);
  }
  return n;
};
const order$1 = ["year", "month", "date", "hour", "minute", "second", "millisecond"];
const confirm = (s, tmp, unit) => {
  const n = order$1.indexOf(unit);
  const arr = order$1.slice(n, order$1.length);
  for (let i = 0; i < arr.length; i++) {
    const want = getUnit(tmp, arr[i]);
    s.epoch = setUnit(s, arr[i], want).epoch;
  }
  return s;
};
const fwdBkwd = function(s, old, goFwd, unit) {
  if (goFwd === true && s.isBefore(old)) {
    s = s.add(1, unit);
  } else if (goFwd === false && s.isAfter(old)) {
    s = s.minus(1, unit);
  }
  return s;
};
const milliseconds = function(s, n) {
  n = validate(n);
  const current = s.millisecond();
  const diff = current - n;
  return s.epoch - diff;
};
const seconds = function(s, n, goFwd) {
  n = validate(n);
  const old = s.clone();
  const diff = s.second() - n;
  const shift = diff * ms.second;
  s.epoch = s.epoch - shift;
  s = fwdBkwd(s, old, goFwd, "minute");
  return s.epoch;
};
const minutes = function(s, n, goFwd) {
  n = validate(n);
  const old = s.clone();
  const diff = s.minute() - n;
  const shift = diff * ms.minute;
  s.epoch -= shift;
  confirm(s, old, "second");
  s = fwdBkwd(s, old, goFwd, "hour");
  return s.epoch;
};
const hours = function(s, n, goFwd) {
  n = validate(n);
  if (n >= 24) {
    n = 23;
  } else if (n < 0) {
    n = 0;
  }
  const old = s.clone();
  let diff = s.hour() - n;
  let shift = diff * ms.hour;
  s.epoch -= shift;
  if (s.date() !== old.date()) {
    s = old.clone();
    if (diff > 1) {
      diff -= 1;
    }
    if (diff < 1) {
      diff += 1;
    }
    shift = diff * ms.hour;
    s.epoch -= shift;
  }
  walkTo(s, {
    hour: n
  });
  confirm(s, old, "minute");
  s = fwdBkwd(s, old, goFwd, "day");
  return s.epoch;
};
const time = function(s, str, goFwd) {
  let m = str.match(/([0-9]{1,2})[:h]([0-9]{1,2})(:[0-9]{1,2})? ?(am|pm)?/);
  if (!m) {
    m = str.match(/([0-9]{1,2}) ?(am|pm)/);
    if (!m) {
      return null;
    }
    m.splice(2, 0, "0");
    m.splice(3, 0, "");
  }
  let h24 = false;
  let hour = parseInt(m[1], 10);
  let minute = parseInt(m[2], 10);
  if (minute >= 60) {
    minute = 59;
  }
  if (hour > 12) {
    h24 = true;
  }
  if (h24 === false) {
    if (m[4] === "am" && hour === 12) {
      hour = 0;
    }
    if (m[4] === "pm" && hour < 12) {
      hour += 12;
    }
  }
  m[3] = m[3] || "";
  m[3] = m[3].replace(/:/, "");
  const sec = parseInt(m[3], 10) || 0;
  const old = s.clone();
  s = s.hour(hour);
  s = s.minute(minute);
  s = s.second(sec);
  s = s.millisecond(0);
  s = fwdBkwd(s, old, goFwd, "day");
  return s.epoch;
};
const date = function(s, n, goFwd) {
  n = validate(n);
  if (n > 28) {
    const max = getMonthLength(s.month(), s.year());
    if (n > max) {
      n = max;
    }
  }
  if (n <= 0) {
    n = 1;
  }
  const old = s.clone();
  walkTo(s, {
    date: n
  });
  s = fwdBkwd(s, old, goFwd, "month");
  return s.epoch;
};
const month = function(s, n, goFwd) {
  if (typeof n === "string") {
    n = n.trim().toLowerCase();
    if (n === "sept") {
      n = "sep";
    }
    n = mapping$1()[n];
  }
  n = validate(n);
  if (n >= 12) {
    n = 11;
  }
  if (n <= 0) {
    n = 0;
  }
  let d = s.date();
  const max = getMonthLength(n, s.year());
  if (d > max) {
    d = max;
  }
  const old = s.clone();
  walkTo(s, {
    month: n,
    date: d
  });
  s = fwdBkwd(s, old, goFwd, "year");
  return s.epoch;
};
const year = function(s, n) {
  if (typeof n === "string" && /^'[0-9]{2}$/.test(n)) {
    n = n.replace(/'/, "").trim();
    n = Number(n);
    if (n > 30) {
      n = 1900 + n;
    } else {
      n = 2e3 + n;
    }
  }
  n = validate(n);
  const targetMonth = s.month();
  const targetDate = Math.min(s.date(), getMonthLength(targetMonth, n));
  walkTo(s, {
    year: n,
    month: targetMonth,
    date: targetDate
  });
  return s.epoch;
};
const week = function(s, n, goFwd) {
  const old = s.clone();
  n = validate(n);
  if (n === 1) {
    if (s.month() === 11 && s.date() >= 29) {
      if (s.week() === 1) {
        return s;
      }
    }
  }
  if (n >= 52 && s.month() === 0 && s.week() >= 52) {
    s = s.year(s.year() - 1);
  }
  s = s.month(0);
  s = s.date(1);
  s = s.day(1, false);
  if (s.month() === 11 && s.date() < 29) {
    s = s.add(1, "week");
  }
  n -= 1;
  s = s.add(n, "weeks");
  s = fwdBkwd(s, old, goFwd, "year");
  return s;
};
const usWeek = function(s, n, goFwd) {
  const old = s.clone();
  n = validate(n);
  if (n === 1 && s.month() === 11 && s.usWeek() === 1) {
    s = s.year(s.year() + 1);
  }
  s = s.month(0);
  s = s.date(1);
  s = s.day(0, false);
  s = s.add(n - 1, "weeks");
  s = fwdBkwd(s, old, goFwd, "year");
  return s;
};
const dayOfYear = function(s, n, goFwd) {
  const ordinal = validate(n);
  const yearStart = s.startOf("year");
  const atOrdinal = (start) => {
    const offset = Math.min(Math.max(ordinal - 1, 0), isLeapYear(start.year()) ? 365 : 364);
    return confirm(start.add(offset, "day"), s, "hour");
  };
  const current = atOrdinal(yearStart);
  if (goFwd === true && current.isBefore(s)) {
    return atOrdinal(yearStart.add(1, "year")).epoch;
  }
  if (goFwd === false && current.isAfter(s)) {
    return atOrdinal(yearStart.minus(1, "year")).epoch;
  }
  return current.epoch;
};
const fromJan1 = (s, target, offset) => {
  const d = /* @__PURE__ */ new Date(0);
  d.setUTCFullYear(target, 0, 1 + offset);
  s = s.date(1);
  s = s.year(d.getUTCFullYear());
  s = s.month(d.getUTCMonth());
  s = s.date(d.getUTCDate());
  return s;
};
const jan1Day = (target) => {
  const d = /* @__PURE__ */ new Date(0);
  d.setUTCFullYear(target, 0, 1);
  return d.getUTCDay();
};
const weekYear = (s, target) => {
  const dow = jan1Day(target) || 7;
  let start = 1 - dow;
  if (dow > 4) {
    start += 7;
  }
  s = fromJan1(s, target, start + (s.week() - 1) * 7 + ((s.day() || 7) - 1));
  if (s.weekYear() > target) {
    s = s.subtract(1, "week");
  }
  return s;
};
const usWeekYear = (s, target) => {
  s = fromJan1(s, target, (s.usWeek() - 1) * 7 + s.day() - jan1Day(target));
  if (s.usWeekYear() > target) {
    s = s.subtract(1, "week");
  }
  return s;
};

let morning = "am";
let evening = "pm";
function am() {
  return morning;
}
function pm() {
  return evening;
}
function set(i18n) {
  morning = i18n.am || morning;
  evening = i18n.pm || evening;
}

const methods$6 = {
  millisecond: function(num) {
    if (num !== void 0) {
      const s = this.clone();
      s.epoch = milliseconds(s, num);
      return s;
    }
    return this.d.getUTCMilliseconds();
  },
  second: function(num, goFwd) {
    if (num !== void 0) {
      const s = this.clone();
      s.epoch = seconds(s, num, goFwd);
      return s;
    }
    return this.d.getUTCSeconds();
  },
  minute: function(num, goFwd) {
    if (num !== void 0) {
      const s = this.clone();
      s.epoch = minutes(s, num, goFwd);
      return s;
    }
    return this.d.getUTCMinutes();
  },
  hour: function(num, goFwd) {
    const d = this.d;
    if (num !== void 0) {
      const s = this.clone();
      s.epoch = hours(s, num, goFwd);
      return s;
    }
    return d.getUTCHours();
  },
  //'3:30' is 3.5
  hourFloat: function(num, goFwd) {
    if (num !== void 0) {
      const s = this.clone();
      const total = Math.trunc(Number((Number(num) * 60).toFixed(6)));
      const minute2 = total % 60;
      const hour2 = Math.trunc(total / 60);
      s.epoch = hours(s, hour2);
      s.epoch = minutes(s, minute2);
      return fwdBkwd(s, this, goFwd, "day");
    }
    const d = this.d;
    const hour = d.getUTCHours();
    let minute = d.getUTCMinutes();
    minute = minute / 60;
    return hour + minute;
  },
  // hour in 12h format
  hour12: function(str, goFwd) {
    const d = this.d;
    if (str !== void 0) {
      const s = this.clone();
      str = ("" + str).trim().toLowerCase();
      const m = str.match(/^([0-9]+)(am|pm)$/);
      if (m) {
        let hour = parseInt(m[1], 10);
        if (hour === 12) {
          hour = 0;
        }
        if (m[2] === "pm") {
          hour += 12;
        }
        s.epoch = hours(s, hour, goFwd);
      }
      return s;
    }
    let hour12 = d.getUTCHours();
    if (hour12 > 12) {
      hour12 = hour12 - 12;
    }
    if (hour12 === 0) {
      hour12 = 12;
    }
    return hour12;
  },
  //some ambiguity here with 12/24h
  time: function(str, goFwd) {
    if (str !== void 0) {
      const s = this.clone();
      str = str.toLowerCase().trim();
      s.epoch = time(s, str, goFwd);
      return s;
    }
    return `${this.h12()}:${zeroPad(this.minute())}${this.ampm()}`;
  },
  // either 'am' or 'pm'
  ampm: function(input, goFwd) {
    let which = am();
    let hour = this.hour();
    if (hour >= 12) {
      which = pm();
    }
    if (typeof input !== "string") {
      return which;
    }
    const s = this.clone();
    input = input.toLowerCase().trim();
    if (hour >= 12 && input === "am") {
      hour -= 12;
      return s.hour(hour, goFwd);
    }
    if (hour < 12 && input === "pm") {
      hour += 12;
      return s.hour(hour, goFwd);
    }
    return s;
  },
  //some hard-coded times of day, like 'noon'
  dayTime: function(str, goFwd) {
    if (str !== void 0) {
      const times = {
        morning: "7:00",
        breakfast: "7:00",
        noon: "12:00",
        lunch: "12:00",
        afternoon: "14:00",
        evening: "18:00",
        dinner: "18:00",
        night: "23:00",
        midnight: "00:00"
      };
      let s = this.clone();
      str = str || "";
      str = str.toLowerCase();
      if (times.hasOwnProperty(str) === true) {
        s = s.time(times[str], goFwd);
      }
      return s;
    }
    const h = this.hour();
    if (h < 6) {
      return "night";
    }
    if (h < 12) {
      return "morning";
    }
    if (h < 17) {
      return "afternoon";
    }
    if (h < 22) {
      return "evening";
    }
    return "night";
  },
  //get/set a traditional iso string
  iso: function(num) {
    if (num !== void 0) {
      return this.set(num);
    }
    return this.format("iso");
  },
  // get/set a new iso string
  isoFull: function(num) {
    if (num !== void 0) {
      return this.set(num);
    }
    return this.format("iso-full");
  },
  epochSeconds: function(num) {
    if (num !== void 0) {
      this.epoch = Math.round(num * 1e3);
      return this;
    }
    if (!this.isValid()) {
      return null;
    }
    return Math.floor(this.epoch / 1e3);
  }
};

const methods$5 = {
  // # day in the month
  date: function(num, goFwd) {
    if (num !== void 0) {
      const s = this.clone();
      const n = parseInt(String(num), 10);
      if (!Number.isNaN(n)) {
        s.epoch = date(s, n, goFwd);
      }
      return s;
    }
    return this.d.getUTCDate();
  },
  //like 'wednesday' (hard!)
  day: function(input, goFwd) {
    if (input === void 0) {
      return this.d.getUTCDay();
    }
    const original = this.clone();
    let want = Number(input);
    if (typeof input === "string") {
      input = input.toLowerCase().trim();
      if (!input) {
        return original;
      }
      if (aliases$1.hasOwnProperty(input)) {
        want = aliases$1[input];
      } else if (Number.isNaN(want)) {
        want = short().indexOf(input);
        if (want === -1) {
          want = long().indexOf(input);
        }
        if (want === -1) {
          return original;
        }
      }
    }
    if (!Number.isInteger(want)) {
      return original;
    }
    const day = this.d.getUTCDay();
    let diff = day - want;
    if (goFwd === true && diff > 0) {
      diff = diff - 7;
    }
    if (goFwd === false && diff < 0) {
      diff = diff + 7;
    }
    const s = this.subtract(diff, "days");
    walkTo(s, {
      hour: original.hour(),
      minute: original.minute(),
      second: original.second()
    });
    return s;
  },
  //these are helpful name-wrappers
  dayName: function(input, goFwd) {
    if (input === void 0) {
      return long()[this.day()];
    }
    let s = this.clone();
    s = s.day(input, goFwd);
    return s;
  }
};

const millennium = function(input) {
  if (input !== void 0) {
    if (typeof input === "string") {
      input = input.replace(/([0-9])(th|rd|st|nd)/, "$1");
      input = Number(input);
      if (isNaN(input)) {
        console.warn("Spacetime: Invalid millennium input");
        return this;
      }
    }
    if (input > 0) {
      input -= 1;
    }
    let year = input * 1e3;
    if (year === 0) {
      year = 1;
    }
    return this.year(year);
  }
  let num = Math.floor(this.year() / 1e3);
  if (num >= 0) {
    num += 1;
  }
  return num;
};
const methods$4 = {
  // day 0-366
  dayOfYear: function(num, goFwd) {
    if (num !== void 0) {
      const s = this.clone();
      s.epoch = dayOfYear(s, num, goFwd);
      return s;
    }
    const d = this.d;
    let sum = d.getUTCDate();
    const month = d.getUTCMonth();
    const year = d.getUTCFullYear();
    for (let i = 0; i < month; i++) {
      sum += getMonthLength(i, year);
    }
    return sum;
  },
  // ISO week-year: the year .week() belongs to - differs from .year() for up to 3 days at each end
  weekYear: function(num) {
    if (num !== void 0) {
      return weekYear(this.clone(), Number(num));
    }
    const week = this.week();
    const month = this.month();
    if (week >= 52 && month === 0) {
      return this.year() - 1;
    }
    if (week === 1 && month === 11) {
      return this.year() + 1;
    }
    return this.year();
  },
  // US week-year: late december can already be week 1 of next year
  usWeekYear: function(num) {
    if (num !== void 0) {
      return usWeekYear(this.clone(), Number(num));
    }
    if (this.usWeek() === 1 && this.month() === 11) {
      return this.year() + 1;
    }
    return this.year();
  },
  // ISO-8601 week number (1-53): weeks start monday, week 1 holds jan 4th
  week: function(num, goFwd) {
    if (num !== void 0) {
      let s = this.clone();
      s = week(s, num, goFwd);
      return s.startOf("day");
    }
    const d = this.d;
    const tmp = /* @__PURE__ */ new Date(0);
    tmp.setUTCFullYear(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
    const weekday = tmp.getUTCDay() || 7;
    tmp.setUTCDate(tmp.getUTCDate() + 4 - weekday);
    const jan1 = /* @__PURE__ */ new Date(0);
    jan1.setUTCFullYear(tmp.getUTCFullYear(), 0, 1);
    return Math.ceil(((tmp.getTime() - jan1.getTime()) / ms.day + 1) / 7);
  },
  // US week number (1-53), like moment: weeks start sunday, and the week holding jan 1st is week 1 of that year
  usWeek: function(num, goFwd) {
    if (num !== void 0) {
      let s = this.clone();
      s = usWeek(s, num, goFwd);
      return s.startOf("day");
    }
    const d = this.d;
    const year = d.getUTCFullYear();
    const today = /* @__PURE__ */ new Date(0);
    today.setUTCFullYear(year, d.getUTCMonth(), d.getUTCDate());
    const saturday = /* @__PURE__ */ new Date(0);
    saturday.setUTCFullYear(year, d.getUTCMonth(), d.getUTCDate() + 6 - today.getUTCDay());
    if (saturday.getUTCFullYear() > year) {
      return 1;
    }
    const jan1 = /* @__PURE__ */ new Date(0);
    jan1.setUTCFullYear(year, 0, 1);
    const daysIn = Math.round((today.getTime() - jan1.getTime()) / ms.day);
    return Math.floor((daysIn + jan1.getUTCDay()) / 7) + 1;
  },
  //either name or number
  month: function(input, goFwd) {
    if (input !== void 0) {
      const s = this.clone();
      s.epoch = month(s, input, goFwd);
      return s;
    }
    return this.d.getUTCMonth();
  },
  //'january'
  monthName: function(input, goFwd) {
    if (input !== void 0) {
      let s = this.clone();
      s = s.month(input, goFwd);
      return s;
    }
    return long$1()[this.month()];
  },
  //q1, q2, q3, q4
  quarter: function(num, goFwd) {
    if (num !== void 0) {
      let s = this.clone();
      if (typeof num === "string") {
        num = num.replace(/^q/i, "");
        num = parseInt(num, 10);
      }
      if (quarters[num]) {
        const month2 = quarters[num][0];
        s = s.month(month2);
        s = s.date(1);
        s = s.startOf("day");
        return fwdBkwd(s, this, goFwd, "year");
      }
      return s;
    }
    const month = this.d.getUTCMonth();
    for (let i = 1; i < quarters.length; i++) {
      if (month < quarters[i][0]) {
        return i - 1;
      }
    }
    return 4;
  },
  //spring, summer, winter, fall
  season: function(input, goFwd) {
    let hem = "north";
    if (this.hemisphere() === "South") {
      hem = "south";
    }
    if (input !== void 0) {
      let s = this.clone();
      for (let i = 0; i < seasons[hem].length; i++) {
        if (input === seasons[hem][i][0]) {
          s = s.month(seasons[hem][i][1]);
          s = s.date(1);
          s = s.startOf("day");
          return fwdBkwd(s, this, goFwd, "year");
        }
      }
      return s;
    }
    const month = this.d.getUTCMonth();
    for (let i = 0; i < seasons[hem].length - 1; i++) {
      if (month >= seasons[hem][i][1] && month < seasons[hem][i + 1][1]) {
        return seasons[hem][i][0];
      }
    }
    return hem === "north" ? "winter" : "summer";
  },
  //the year number
  year: function(num) {
    if (num !== void 0) {
      const s = this.clone();
      s.epoch = year(s, num);
      return s;
    }
    return this.d.getUTCFullYear();
  },
  //bc/ad years
  era: function(str) {
    if (str !== void 0) {
      const s = this.clone();
      str = str.toLowerCase();
      const year$1 = s.d.getUTCFullYear();
      if (str === "bc" && year$1 > 0) {
        s.epoch = year(s, year$1 * -1);
      }
      if (str === "ad" && year$1 < 0) {
        s.epoch = year(s, year$1 * -1);
      }
      return s;
    }
    if (this.d.getUTCFullYear() < 0) {
      return "BC";
    }
    return "AD";
  },
  // 2019 -> 2010
  decade: function(input) {
    if (input !== void 0) {
      input = String(input);
      input = input.replace(/([0-9])'?s$/, "$1");
      input = input.replace(/([0-9])(th|rd|st|nd)/, "$1");
      if (!input) {
        console.warn("Spacetime: Invalid decade input");
        return this;
      }
      if (input.length === 2 && /[0-9][0-9]/.test(input)) {
        input = "19" + input;
      }
      let year = Number(input);
      if (isNaN(year)) {
        return this;
      }
      year = Math.floor(year / 10) * 10;
      return this.year(year);
    }
    return this.startOf("decade").year();
  },
  // 1950 -> 19+1
  century: function(input) {
    if (input !== void 0) {
      if (typeof input === "string") {
        input = input.replace(/([0-9])(th|rd|st|nd)/, "$1");
        input = input.replace(/(?<![0-9])([0-9]+) ?(b\.?c\.?|a\.?d\.?)/i, (a, b, c) => {
          if (/b\.?c\.?/i.test(c)) {
            b = "-" + b;
          }
          return b;
        });
        input = input.replace(/c$/, "");
      }
      let year = Number(input);
      if (isNaN(year)) {
        console.warn("Spacetime: Invalid century input");
        return this;
      }
      if (year === 0) {
        year = 1;
      }
      if (year >= 0) {
        year = (year - 1) * 100;
      } else {
        year = (year + 1) * 100;
      }
      return this.year(year);
    }
    let num = this.startOf("century").year();
    num = Math.floor(num / 100);
    if (num < 0) {
      return num - 1;
    }
    return num + 1;
  },
  // 2019 -> 2+1
  millenium: millennium,
  // alias without typo
  millennium
};

const methods$3 = {
  ...methods$6,
  ...methods$5,
  ...methods$4,
  //aliases
  milliseconds: methods$6.millisecond,
  seconds: methods$6.second,
  minutes: methods$6.minute,
  hours: methods$6.hour,
  hour24: methods$6.hour,
  h12: methods$6.hour12,
  h24: methods$6.hour,
  days: methods$5.day
};

const precision = {
  second: "millisecond",
  minute: "second",
  quarterhour: "minute",
  hour: "minute",
  date: "hour",
  week: "hour",
  month: "day",
  quarter: "day",
  season: "day",
  year: "day"
};
const years = { decade: 10, century: 100 };
const roundTo = (s, subunit, forward) => {
  const lower = s.startOf(subunit);
  const upper = lower.add(1, subunit);
  const below = s.epoch - lower.epoch;
  const above = upper.epoch - s.epoch;
  if (below < above || below === above && forward) {
    return lower;
  }
  return upper;
};
const addFraction = (s, num, unit) => {
  if (Object.prototype.hasOwnProperty.call(years, unit)) {
    return s.add(num * years[unit], "year");
  }
  if (!Object.prototype.hasOwnProperty.call(precision, unit)) {
    return null;
  }
  const start = s.clone();
  const whole = Math.trunc(num);
  let duration = ms[unit];
  if (unit === "month" || unit === "quarter" || unit === "season" || unit === "year") {
    s = s.add(whole, unit);
    if (!s.isValid()) {
      return s;
    }
    num %= 1;
    duration = s.add(1, unit).epoch - s.epoch;
    if (unit === "month") {
      duration = 28 * ms.day;
    }
  } else if (unit === "quarterhour") {
    duration = 15 * ms.minute;
  }
  s.epoch = Math.round(s.epoch + num * duration);
  const subunit = precision[unit];
  if (subunit === "millisecond" || !s.isValid()) {
    return s;
  }
  const rounded = roundTo(s, subunit, num > 0);
  const near = start.add(whole, unit);
  const far = start.add(whole + Math.sign(num), unit);
  if (!near.isValid() || !far.isValid()) {
    return rounded;
  }
  const min = Math.min(near.epoch, far.epoch);
  const max = Math.max(near.epoch, far.epoch);
  if (rounded.epoch >= min && rounded.epoch <= max) {
    return rounded;
  }
  s.epoch = Math.min(max, Math.max(min, s.epoch));
  return s;
};

const order = ["millisecond", "second", "minute", "hour", "date", "month"];
const keep = {
  second: order.slice(0, 1),
  minute: order.slice(0, 2),
  quarterhour: order.slice(0, 2),
  // hours are elapsed time - a half-hour dst shift (lord howe) moves the clock minutes
  hour: order.slice(0, 2),
  date: order.slice(0, 4),
  month: order.slice(0, 4),
  quarter: order.slice(0, 4),
  season: order.slice(0, 4),
  year: order,
  decade: order,
  century: order
};
keep.season = keep.date;
keep.quarter = keep.date;
const dstAwareUnits = {
  year: true,
  quarter: true,
  season: true,
  month: true,
  date: true
};
const keepDate = {
  month: true,
  quarter: true,
  season: true,
  year: true,
  decade: true,
  century: true
};
const add = function(num, unit) {
  let s = this.clone();
  if (!s.isValid() || !unit || num === 0) {
    return s;
  }
  const old = this.clone();
  const inputUnit = unit;
  unit = normalize$2(unit);
  if (unit === "millisecond") {
    s.epoch += num;
    return s;
  }
  if (unit === "fortnight") {
    num *= 2;
    unit = "week";
  }
  if (unit === "millennium") {
    return s.add(num * 1e3, "year");
  }
  if (Number.isFinite(num) && !Number.isInteger(num)) {
    const fractional = addFraction(s, num, unit);
    if (fractional) {
      return fractional;
    }
  }
  if (unit === "week") {
    return s.add(num * 7, "day");
  }
  if (!Object.prototype.hasOwnProperty.call(ms, unit) && !Object.prototype.hasOwnProperty.call(keep, unit) && unit !== "weekend") {
    if (s.silent === false) {
      console.warn(`Warn: unsupported arithmetic unit "${inputUnit}"`);
    }
    return s;
  }
  if (ms[unit]) {
    s.epoch += ms[unit] * num;
  } else if (unit === "weekend") {
    s.epoch += ms.day * (num * 7);
  } else if (unit === "quarter" || unit === "season") {
    s.epoch += ms.month * (num * 3);
  } else if (unit === "quarterhour") {
    s.epoch += ms.minute * 15 * num;
  }
  if (!s.isValid()) {
    return s;
  }
  let want = {};
  if (keep[unit]) {
    keep[unit].forEach((u) => {
      want[u] = getUnit(old, u);
    });
  }
  if (dstAwareUnits[unit]) {
    const diff = old.timezone().current.offset - s.timezone().current.offset;
    s.epoch += diff * 3600 * 1e3;
  }
  if (unit === "month") {
    want.month = old.month() + num;
    want = months(want, old);
  }
  if (unit === "weekend" && s.day() !== 6) {
    s = s.day(6, true);
  } else if (unit === "date") {
    if (num < 0) {
      want = daysBack(want, old, num);
    } else {
      const sum = old.date() + num;
      want = days(want, old, sum);
    }
    if (num !== 0 && old.isSame(s, "day")) {
      want.date = old.date() + num;
    }
  } else if (unit === "quarter" || unit === "season") {
    want.month = old.month() + num * 3;
    want.year = old.year();
    if (want.month < 0) {
      const years = Math.floor(want.month / 12);
      const remainder = want.month + Math.abs(years) * 12;
      want.month = remainder;
      want.year += years;
    } else if (want.month >= 12) {
      const years = Math.floor(want.month / 12);
      want.month = want.month % 12;
      want.year += years;
    }
    want.date = old.date();
  } else if (unit === "year") {
    const wantYear = old.year() + num;
    const haveYear = s.year();
    want.year = wantYear;
    if (haveYear < wantYear) {
      const toAdd = Math.floor(num / 4) || 1;
      s.epoch += Math.abs(ms.day * toAdd);
    } else if (haveYear > wantYear) {
      const toAdd = Math.floor(num / 4) || 1;
      s.epoch += ms.day * toAdd;
    }
  } else if (unit === "decade") {
    want.year = old.year() + num * 10;
  } else if (unit === "century") {
    want.year = old.year() + num * 100;
  }
  if (keepDate[unit]) {
    const year = want.year !== void 0 ? want.year : old.year();
    const max = getMonthLength(want.month, year);
    want.date = old.date();
    if (want.date > max) {
      want.date = max;
    }
  }
  if (Object.keys(want).length > 1) {
    walkTo(s, want);
  }
  return s;
};
const subtract = function(num, unit) {
  const s = this.clone();
  return s.add(num * -1, unit);
};
const methods$2 = { add, subtract, minus: subtract, plus: add };

const print = {
  millisecond: (s) => {
    return s.epoch;
  },
  second: (s) => {
    return [s.year(), s.month(), s.date(), s.hour(), s.minute(), s.second()].join("-");
  },
  minute: (s) => {
    return [s.year(), s.month(), s.date(), s.hour(), s.minute()].join("-");
  },
  hour: (s) => {
    return [s.year(), s.month(), s.date(), s.hour()].join("-");
  },
  day: (s) => {
    return [s.year(), s.month(), s.date()].join("-");
  },
  week: (s) => {
    const start = s.startOf("week");
    return [start.year(), start.month(), start.date()].join("-");
  },
  month: (s) => {
    return [s.year(), s.month()].join("-");
  },
  quarter: (s) => {
    return [s.year(), s.quarter()].join("-");
  },
  year: (s) => {
    return s.year();
  },
  date: (s) => {
    return [s.year(), s.month(), s.date()].join("-");
  },
  // (a season can begin in the december of the year before)
  season: (s) => {
    const start = s.startOf("season");
    return [start.year(), start.month()].join("-");
  },
  decade: (s) => {
    return s.startOf("decade").year();
  },
  century: (s) => {
    return s.startOf("century").year();
  }
};
const isSame = function(b, unit, tzAware = true) {
  const a = this;
  if (!unit) {
    return null;
  }
  if (typeof b === "string" && typeof unit === "object") {
    const tmp = b;
    b = unit;
    unit = tmp;
  }
  let other = b;
  if (b != null && typeof other.isValid !== "function") {
    other = this.clone().set(b);
  }
  if (!a.isValid() || other == null || other.isValid == null || !other.isValid()) {
    return false;
  }
  const name = unit.replace(/ies$/, "y").replace(/s$/, "");
  const alignZone = tzAware === true && a.tz !== other.tz;
  const alignWeek = name === "week" && a._weekStart !== other._weekStart;
  if (alignZone || alignWeek) {
    other = other.clone();
    if (alignZone) {
      other.tz = a.tz;
    }
    if (alignWeek) {
      other._weekStart = a._weekStart;
    }
  }
  if (Object.hasOwn(print, name)) {
    return print[name](a) === print[name](other);
  }
  return null;
};
var sameFns = { isSame };

const validEpoch = (epoch) => Number.isFinite(epoch) && !isNaN(new Date(epoch).getTime());
const methods$1 = {
  isAfter: function(d) {
    d = beADate(d, this);
    const epoch = getEpoch(d);
    if (!this.isValid() || !validEpoch(epoch)) {
      return false;
    }
    return this.epoch > epoch;
  },
  isBefore: function(d) {
    d = beADate(d, this);
    const epoch = getEpoch(d);
    if (!this.isValid() || !validEpoch(epoch)) {
      return false;
    }
    return this.epoch < epoch;
  },
  isEqual: function(d) {
    d = beADate(d, this);
    const epoch = getEpoch(d);
    if (!this.isValid() || !validEpoch(epoch)) {
      return false;
    }
    return this.epoch === epoch;
  },
  isBetween: function(start, end, isInclusive = false) {
    start = beADate(start, this);
    end = beADate(end, this);
    const startEpoch = getEpoch(start);
    if (!this.isValid() || !validEpoch(startEpoch)) {
      return false;
    }
    const endEpoch = getEpoch(end);
    if (!validEpoch(endEpoch)) {
      return false;
    }
    if (isInclusive) {
      return this.isBetween(start, end) || this.isEqual(start) || this.isEqual(end);
    }
    return startEpoch < this.epoch && this.epoch < endEpoch;
  }
};

const methods = {
  i18n: function(data) {
    if (isObject(data.days)) {
      set$4(data.days);
    }
    if (isObject(data.months)) {
      set$5(data.months);
    }
    if (isBoolean(data.useTitleCase)) {
      set$3(data.useTitleCase);
    }
    if (isObject(data.ampm)) {
      set(data.ampm);
    }
    if (isObject(data.distance)) {
      set$1(data.distance);
    }
    if (isObject(data.units)) {
      set$2(data.units);
    }
    return this;
  }
};

let timezones = all;
class Spacetime {
  epoch;
  tz;
  silent;
  british;
  _weekStart;
  _today;
  constructor(input, tz, options = {}) {
    this.epoch = null;
    this.tz = lookupTz(tz == null ? inputTimezone(input) : tz, timezones);
    this.silent = options.silent !== void 0 ? options.silent : true;
    this.british = options.dmy || options.british;
    this._weekStart = options.weekStart !== void 0 ? options.weekStart : 1;
    this._today = toParts(options.today);
    const tmp = parseInput(this, input, tz);
    this.epoch = tmp.epoch;
    if (tmp.tz) {
      this.tz = tmp.tz;
    }
  }
  // Internal clock view: read its UTC fields, not the host's local fields.
  get d() {
    if (!Number.isFinite(this.epoch)) {
      return /* @__PURE__ */ new Date(NaN);
    }
    const offset = quickOffset(this);
    return new Date(this.epoch + Math.round(offset * 36e5));
  }
  // timezone data lives on the instance, to allow adding new timezones
  get timezones() {
    return timezones;
  }
  set timezones(obj) {
    timezones = obj;
  }
  clone() {
    return new Spacetime(this.isValid() ? this.epoch : NaN, this.tz, {
      silent: this.silent,
      dmy: this.british,
      weekStart: this._weekStart,
      today: this._today
    });
  }
  /**
   * @deprecated use toNativeDate()
   * @returns native date object at the same epoch
   */
  toLocalDate() {
    return this.toNativeDate();
  }
  /**
   * @returns native date object at the same epoch
   */
  toNativeDate() {
    return new Date(this.isValid() ? this.epoch : NaN);
  }
  toTemporal() {
    return toTemporal(this);
  }
}
Object.assign(Spacetime.prototype, methods$7, methods$3, methods$2, sameFns, methods$1, methods);

const whereIts = (a, b) => {
  let start = new Spacetime(null);
  let end = new Spacetime(null);
  start = start.time(a);
  if (b) {
    end = end.time(b);
  } else {
    end = start.add(59, "minutes");
  }
  const startMinute = start.hour() * 60 + start.minute();
  const endMinute = end.hour() * 60 + end.minute();
  const tzs = Object.keys(start.timezones).filter((tz) => {
    if (tz.indexOf("/") === -1) {
      return false;
    }
    const m = new Spacetime(null, tz);
    if (m.tz !== tz) {
      return false;
    }
    const minute = m.hour() * 60 + m.minute();
    if (!b && endMinute < startMinute) {
      return minute >= startMinute || minute <= endMinute;
    }
    return minute >= startMinute && minute <= endMinute;
  });
  return tzs.map(titleCase);
};

var version = "7.19.0";

const create = (input, tz, options) => new Spacetime(input, tz, options);
const setToday = function(s) {
  const today = s._today || {};
  Object.keys(today).forEach((k) => {
    if (isUnitKey(k)) {
      s = setUnit(s, k, today[k]);
    }
  });
  return s;
};
const now = (tz, options) => {
  let s = new Spacetime((/* @__PURE__ */ new Date()).getTime(), tz, options);
  s = setToday(s);
  return s;
};
const extend = function(obj = {}) {
  Object.keys(obj).forEach((k) => {
    const proto = Spacetime.prototype;
    if (k in proto && proto[k] !== obj[k]) {
      console.warn(`Spacetime Warning: .extend() is overriding the existing method '${k}'`);
    }
    proto[k] = obj[k];
  });
  return main;
};
const main = Object.assign(create, {
  now,
  today: (tz, options) => now(tz, options).startOf("day"),
  tomorrow: (tz, options) => now(tz, options).add(1, "day").startOf("day"),
  yesterday: (tz, options) => now(tz, options).subtract(1, "day").startOf("day"),
  fromUnixSeconds: (secs, tz, options) => new Spacetime(Math.round(secs * 1e3), tz, options),
  extend,
  plugin: extend,
  timezones: () => new Spacetime().timezones,
  max: (tz, options) => {
    const s = new Spacetime(null, tz, options);
    s.epoch = 864e13;
    return s;
  },
  min: (tz, options) => {
    const s = new Spacetime(null, tz, options);
    s.epoch = -864e13;
    return s;
  },
  //find tz by time
  whereIts,
  version,
  tzdbVersion
});

module.exports = main;
