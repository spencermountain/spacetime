import fs from 'node:fs'
import unpack from '../src/geojson/_lib.js'
import data from '../src/geojson/packed.js'
const geojson = {
  type: 'FeatureCollection',
  features: []
}
Object.keys(data).forEach(tz => {
  geojson.features.push(unpack(data[tz]))
})
fs.writeFileSync('./combined.json', JSON.stringify(geojson, null, 2))
export default geojson
