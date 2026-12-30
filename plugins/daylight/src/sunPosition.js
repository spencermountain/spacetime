import sunCalc from 'suncalc'
import spacetimeGeo from 'spacetime-geo'

function toDegree(radians) {
  const pi = Math.PI
  return radians * (180 / pi)
}

// 0 is the equator, or the prime meridian
const isMissing = (num) => !num && num !== 0

const sunPosition = function (s, lat, lng) {
  if (lat === undefined || lng === undefined) {
    const guess = s.point()
    lat = guess.lat
    lng = guess.lng
  }
  if (isMissing(lat) || isMissing(lng)) {
    return {}
  }
  s.in = s.in || spacetimeGeo.in //bolt-on the plugin
  s = s.in(lat, lng)
  const d = new Date(s.epoch)
  const res = sunCalc.getPosition(d, lat, lng)
  // return res
  return {
    azimuth: toDegree(res.azimuth),
    altitude: toDegree(res.altitude),
  }
}
export default sunPosition
