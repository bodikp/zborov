import fs from 'node:fs'
process.env.ZBOROV_BASE='1'
const {modern}=await import('../rooftops.js')
import {byId} from '../duklianska.js'
import {sarisById} from '../sariska.js'
const custom=[...byId.keys(),...sarisById.keys(),'1574826700']
fs.writeFileSync(process.argv[2]+'/seed.json',JSON.stringify({...modern,custom}))
