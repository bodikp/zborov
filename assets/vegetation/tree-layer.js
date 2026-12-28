import {createTreeLayer} from '../../packages/renderer/tree-layer.js'
import {thinLeaf} from './transmission.js'
import {packCrown} from './crown.js'
import {canopy} from './canopy.js'
import {specimen} from './catalog.js'
import {clusterCrown} from './distant-crown.js'
import {screenBladeLevels} from './screen-blades.js'
import {blockSize,selectLevel} from './leaf-clusters.js'

// Bind the shared renderer to the library without coupling it to a world.
export function treeLayer(list,refresh){
 return createTreeLayer(list,refresh,{specimen,packCrown,canopy,bladeLevels:screenBladeLevels,clusterCrown,thinLeaf,blockSize,selectLevel})
}
