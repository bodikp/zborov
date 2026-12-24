import * as T from 'three'
import fs from 'node:fs'
import {makeHeight,landMesh} from './land.js'
import {makeCastle} from './ruin.js'
import {portals} from './fabric.js'
import {elevation as read} from './terrain.mjs'
globalThis.assets={'valley.bin':','+read('valley').toString('base64'),'ground.bin':','+read('ground').toString('base64')}
makeHeight(new Uint8Array(read('relief')).buffer)
export const scene=new T.Scene(),mat=new T.MeshStandardMaterial({side:T.DoubleSide})
makeCastle(scene,mat,mat)
export const hill=landMesh(T,mat)
scene.add(hill)
