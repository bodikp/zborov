import {lane} from './sariska.js'
import {walkLine,streetLine} from './villageWalk.js'
import {estates} from './valley.js'
import {site} from './geo/gardens.js'
import {destinations} from './villageStops.js'
import {old,modern,river} from './rooftops.js'
import {grid} from './atlas.js'
import * as T from 'three'
export function drawVillage(svg,year,idx,camera,go){
 const line=p=>p.map(q=>q.join(',')).join(' ')
 const context=year===2026?modern:old
 const [x,z]=grid(camera.position.x,camera.position.z)
 const dir=camera.getWorldDirection(new T.Vector3())
 const az=Math.atan2(dir.x,-dir.z)*180/Math.PI
 svg.innerHTML='<rect width="1170" height="1275" x="-325" y="-800" fill="#29372f"/>'+
  '<polyline fill="none" points="'+line(river)+'" stroke="#79afb9" stroke-width="13"/>'+
  (year===2026?Object.values(site.areas).map(p=>'<polygon fill="#647b55" stroke="#becd8d" stroke-width="2" points="'+line(p)+'"/>').join(''):'')+
  context.r.map(([w,p])=>'<polyline points="'+line(p)+'" fill="none" stroke="#af9471" stroke-width="'+Math.max(3,w)+'" />').join('')+
  estates[year].accepted.map(({x,z,w,d,a,ring})=>ring?'<polygon fill="#dec99c" opacity=".63" points="'+line(ring)+'"/>':'<rect x="'+(-w/2)+'" y="'+(-d/2)+'" width="'+w+'" height="'+d+'" fill="#dec99c" opacity=".63" transform="translate('+x+' '+z+')rotate('+(-a*180/Math.PI)+')"/>').join('')+
  '<polyline fill="none" points="'+line(walkLine(year))+'" stroke="#71eee8" stroke-width="6" stroke-linejoin="round" stroke-dasharray="10 4"/>'+
  '<polyline fill="none" points="'+line(streetLine(year))+'" stroke="#ffd986" stroke-width="6" stroke-linejoin="round" stroke-dasharray="10 4"/>'+
  (year===2026?'<polyline fill="none" points="'+line(lane)+'" stroke="#aed5fc" stroke-width="6" stroke-dasharray="10 4"/>':'')+
  '<g fill="#fff" font-size="29"><text x="-293" y="-398">N</text><path d="M-282 -456l-11 23 11-5 11 5Z"/><text x="-298" y="438">100 m</text><rect x="-297" y="402" width="100" height="5"/></g>'+
  [[26,162,-204,188,0],[1,1,-216,-17,1],[142,50,235,65,2],[148,156,232,200,4],[85,-330,179,-356,5],[76,-316,-215,-281,6],[352,-34,343,-136,9],...(year===2026?[[477,-35,597,-33,60],[497,26,614,111,189],[724,-179,703,-303,73],[264,-282,450,-285,83]]:[])].map(([u,v,tx,tz,i])=>'<g data-i="'+i+'" role="button" tabindex="0" style="cursor:pointer"><path d="M'+u+','+v+' L'+tx+','+tz+'" stroke="#e9d2a2" stroke-width="3"/><circle cx="'+u+'" cy="'+v+'" r="10" fill="#ffd273"/><rect x="'+(tx-117)+'" y="'+(tz-38)+'" width="234" height="77" rx="36" fill="'+(i===idx?'#f5dfad':'#101c1b')+'"/><text x="'+tx+'" y="'+(tz+11)+'" font-size="31" fill="'+(i===idx?'#142220':'white')+'" text-anchor="middle">'+({189:'Cemetery',60:'Dom smútku',73:'No. 18',83:'No. 249'}[i]||['Šerédy','St Sophia','Footbridge','','Crossing','St Margaret','St Anne','','','No. 27'][i])+'</text></g>').join('')+
  '<g pointer-events="none" transform="translate('+x+' '+z+')rotate('+az+')"><path d="M0 -69L-47 0Q0 25 47 0Z" fill="#64edea66"/><circle r="14" fill="#4ce6de" stroke="#173730" stroke-width="3"/></g>'
 for(let item of svg.querySelectorAll('[data-i]')){
  item.onclick=()=>go(+item.dataset.i)
  item.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();item.onclick()}}
 }
}
