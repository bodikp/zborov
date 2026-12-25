import {dragPreference} from '../renderer/navigation.js'
export function touchPreference(){
 return dragPreference(document.getElementById('grabView'),document.getElementById('turnView'),
   true)
}
