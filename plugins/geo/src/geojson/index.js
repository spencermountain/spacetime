import data from './packed.js'
import indexData from '../_lib.js'
import unpack from './_lib.js'

const features = indexData(data)
const geojson = function () {
  const tz = this.timezone().name.toLowerCase()
  if (!Object.hasOwn(features, tz)) {
    return null
  }
  return unpack(features[tz])
}

export default geojson
