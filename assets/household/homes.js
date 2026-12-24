// Y-up metres. Shells are typological studies, dimensions are tunable hypotheses.
// All wall openings, cutaways and collision rectangles share the same layout.
import * as T from 'three'

const span = ['Width', 'Šírka', 'm', 5.4, 6.4, .1, 5.4, 5.9, 6.2]
const pitch = ['Roof pitch', 'Sklon strechy', '°', 36, 49, 1, 45, 42, 39]
const hip = ['Front hip run', 'Dĺžka valby', 'm', 2.2, 3.6, .1, 2.9, 2.6, 3.4]
export const specs = {
  H1: {
    span,
    room: ['Room depth', 'Hĺbka chyže', 'm', 5.1, 6.3, .1, 5.1, 5.7, 6],
    hall: ['Hall depth', 'Hĺbka siene', 'm', 4.2, 5.5, .1, 4.2, 5.4, 4.7],
    stable: ['Stable depth', 'Hĺbka stajne', 'm', 3.2, 6, .1, 3.3, 4.3, 5.8],
    gate: ['Gate width', 'Šírka brány', 'm', 1.9, 2.7, .1, 2, 2.6, 2.3],
    pitch, hip,
    wash: ['Limewash courses', 'Rady bielenia', '', 0, 12, 1, 0, 0, 12],
  },
  H2: {
    span,
    room: ['Dwelling length', 'Dĺžka obydlia', 'm', 5, 6.8, .1, 5.2, 6.3, 5.8],
    hall: ['Hall length', 'Dĺžka pitvora', 'm', 3.6, 4.8, .1, 3.8, 4.7, 4.2],
    wing: ['Farm wing', 'Hospodárske krídlo', 'm', 6.6, 10.5, .1, 6.7, 10.2, 8.4],
    bays: ['Work bays', 'Počet polí', '', 2, 4, 1, 2, 4, 3],
    gate: ['Cart opening', 'Vjazd pre voz', 'm', 2.4, 3.8, .1, 2.5, 3.4, 3.1],
    side: ['Mirror yard', 'Obrátiť dvor', '', 0, 1, 1, 0, 0, 1],
    pitch, hip,
  },
  H3: {
    span: ['Width', 'Šírka', 'm', 4.8, 6, .1, 5.1, 5.6, 5.9],
    room: ['Best room', 'Parádna izba', 'm', 4, 6, .1, 4.3, 5.3, 5.8],
    kitchen: ['Kitchen width', 'Šírka kuchyne', 'm', 3.5, 5, .1, 3.8, 4.5, 4.1],
    pantry: ['Pantry width', 'Šírka komory', 'm', 1.8, 3, .1, 2, 2.2, 2.6],
    porch: ['Porch depth', 'Hĺbka verandy', 'm', 1.3, 2.2, .1, 1.3, 1.7, 2.1],
    stable: ['Stable length', 'Dĺžka maštale', 'm', 3, 5.5, .1, 3.1, 4.2, 5.4],
    pitch: ['Roof pitch', 'Sklon strechy', '°', 27, 42, 1, 36, 31, 39],
    side: ['Mirror plan', 'Obrátiť pôdorys', '', 0, 1, 1, 0, 1, 0],
  }
}
const PI = Math.PI
const Y = .31 // top of floor
const halfWall = .105
const mid = (a,b) => (a+b)*.5

const signs = [-1,1]
function box(k,g,n,m,x,y,z,w,h,d) { return k.box(n,m,[x,y,z],[w,h,d],undefined,g) }

// Suggested dressing for the window recess, independent of the hinged leaf.
// A gathered linen edge fans out at the bottom. Yarn stripes share the folds
// of the fabric rather than intersecting them as a second, flat surface.
function curtains(k,g,w,h,wide) {
  const rodY=h+.097, rodZ=-.197
  const end=w/2+.18
  k.rod('curtain rail','walnut',[-end,rodY,rodZ],[end,rodY,rodZ],.015,g,10)
  const drape=polygons(k,g)
  for(const s of signs){
    const anchor=s*(end-.09)
    k.rod('rail bracket','iron',[anchor,rodY,-.1],[anchor,rodY,rodZ],.009,g,7)
    k.cyl('rail finial','oak',[s*end,rodY,rodZ],.023,.027,.041,[0,0,PI/2],g,10)
    const drop=rodY-.07-k.rand()*.019
    const phase=k.rand(), waves=wide?5:4
    function fold(u,v) {
      const swell=Math.exp(-((v-.38)**2)*18)
      const t=2*PI*(waves*u+phase+.21*Math.sin(PI*v)*u)
      const x=s*(w/2+.118+.012*Math.sin(PI*v)-u*(w*.292+.045-.11*swell))
      const y=rodY-drop*(1-v)+.015*(1-v)*Math.sin(t*.39)+.008*u*u
      const z=rodZ-(.029+.004*Math.sin(v*7))*Math.cos(t)-.052*(1-v)**2
      return [x,y,z]
    }
    const bands=[0,.028,.038,.059,.093,.114,.125,.21,.32,.415,.54,.67,.79,.91,.964,1]
    for(let i=0;i<waves*6;i++)for(let j=1;j<bands.length;j++){
      const l=i/(waves*6),r=(i+1)/(waves*6),a=bands[j-1],b=bands[j]
      const mat=j===2||j===4||j===6?'redcloth':j===1||j===15?'stripe':'linen'
      drape.face(mat,fold(l,a),fold(r,a),fold(r,b),fold(l,b),
        [[l,a*3],[r,a*3],[r,b*3],[l,b*3]])
    }
  }
  drape.finish('gathered linen')
}

// The local +Z face always looks outwards. Reveal depths remain physical even
// as the room is resized. Glazing is set inside a real gap between wall pieces.
function glazing(k,g,w,h,style,tint,flowers) {
  const wide = style === 'brick'
  const wood = wide ? 'whitewood' : 'pine'
  const frame = wide ? 'cream' : tint
  const half = w/2
  box(k,g,'glass','glass',0,h/2,0,w-.08,h-.09,.011)
  for (const s of signs) {
    box(k,g,'sash upright',wood,s*(half-.028),h/2,0,.056,h,.07)
    box(k,g,'outer reveal',frame,s*(half+.036),h/2,.118,.128,h+.21,.066)
    box(k,g,'inner reveal',wood,s*(half+.014),h/2,-.12,.10,h+.13,.04)
    box(k,g,'sash rail',wood,0,s<0?.028:h-.028,0,w-.112,.056,.07)
  }
  box(k,g,'casement post',wood,0,h/2,.011,.048,h-.11,.066)
  for(let i=1;i<3;i++) box(k,g,'glazing bar',wood,0,h*i/3,.007,w-.11,.028,.039)
  box(k,g,'window head',frame,0,h+.062,.121,w+.29,.126,.077)
  box(k,g,'drip cap',wide?'trim':'walnut',0,h+.145,.136,w+.38,.045,.16)
  box(k,g,'windowsill','oak',0,-.012,.039,w+.32,.066,.355)
  box(k,g,'sill apron',frame,0,-.096,.126,w+.175,.10,.048)
  box(k,g,'inner window head',wood,0,h+.029,-.127,w+.167,.081,.057)
  box(k,g,'sill nose','oak',0,-.022,-.16,w+.275,.052,.064)
  box(k,g,'sash plate','iron',.004,h*.52,-.029,.04,.126,.01)
  k.rod('casement lever','brass',[0,h*.53,-.033],[.006,h*.462,-.075],.009,g,8)
  curtains(k,g,w,h,wide)
  if (wide) {
    for(const side of signs) {
      const x=side*(half*1.5+.135)
      box(k,g,'shutter panel',tint,x,h/2,.13,half,h-.05,.043)
      for(let i=1;i<=7;i++) {
        k.box('shutter louvre',tint,[x,.075+i*(h-.15)/8,.151],[half-.082,.088,.027],[-.32,0,0],g)
      }
      for(const y of [.12,h-.12]) {
        box(k,g,'shutter strap','iron',x,y,.161,half*.94,.048,.014)
        box(k,g,'shutter gudgeon','iron',side*(half+.126),y,.15,.116,.046,.04)
        k.cyl('shutter pin','iron',[side*(half+.116),y,.171],.015,.015,.098,undefined,g,8)
      }
    }
  }
  if (flowers) {
    // A flowered porch appears in the account of the 1917 dedication.
    box(k,g,'painted window box','redwood',0,.025,.278,w+.10,.175,.196)
    box(k,g,'box rim','cream',0,.11,.278,w+.13,.032,.214)
    box(k,g,'potting soil','dirt',0,.128,.278,w+.06,.011,.164)
    for(let n=0;n<10;n++) {
      const x=(k.rand()-.5)*w, z=.262+k.rand()*.064, y=.21+k.rand()*.155
      k.rod('stem','green',[x,.13,z],[x,y,z],.005,g,6)
      k.ball('geranium leaf','green',[x,.171,z],[.075,.049,.064],g)
      k.ball('geranium blossom',n%3===0?'white':n%2?'red':'#c3323e',[x,y,z],[.049,.043,.053],g)
    }
  }
}

function door(k,g,w,h,gate,tint,leaf) {
  const wood = gate ? 'walnut' : 'oak'
  for(const s of signs) {
    box(k,g,'door post',wood,s*(w/2+.04),h/2,0,.106,h,.25)
    box(k,g,'door casing',gate?'beam':tint,s*(w/2+.04),h/2,.128,.135,h,.055)
  }
  box(k,g,'lintel',wood,0,h+.066,0,w+.31,.132,.26)
  box(k,g,'lintel cap',gate?'beam':tint,0,h+.143,.097,w+.38,.038,.156)
  box(k,g,'worn threshold','oak',0,.012,0,w,.024,.24)
  if(!leaf) return
  for(const s of gate?signs:[-1]) {
    const a = gate ? w*.49 : w*.97
    const wing = k.group('open door leaf',[s*(w/2-.027),0,.14],[0,s*PI*.5,0],g)
    const n=Math.ceil(a/.17)
    for(let j=0;j<n;j++) {
      box(k,wing,'vertical door plank',gate?['oak','wood','beam'][j%3]:tint,-s*a*(j+.5)/n,h/2,0,a/n-.002,h-.055,.05)
    }
    for(const y of [.21,h-.21]) {
      box(k,wing,'door batten','oak',-s*a/2,y,-.042,a-.05,.105,.034)
      box(k,wing,'strap hinge','iron',-s*a*.27,y,.034,a*.54,.052,.018)
      k.cyl('hinge pin','iron',[0,y,.042],.018,.018,.139,undefined,wing,8)
      for(const t of [.08,.26,.48])k.cyl('forged rivet','steel',[-s*a*t,y,.046],.012,.014,.011,[PI/2,0,0],wing,7)
    }
    k.beam('diagonal door brace','oak',[-s*.077,.27,-.042],[-s*(a-.077),h-.27,-.042],.085,.034,wing)
    k.rod('pull stud','iron',[-s*(a-.135),1.032,.022],[-s*(a-.135),1.032,.059],.014,wing,8)
    k.box('escutcheon','iron',[-s*(a-.135),1.017,.028],[.071,.071,.014],[0,0,PI/4],wing)
    k.torus('ring pull','iron',[-s*(a-.135),.98,.05],.052,.011,undefined,wing)
  }
}
function walls(k,house,top,tint,roof) {
  const intervals = house.walk
  const margin=halfWall+.25
  function rect(x0,z0,x1,z1,pad=margin) {
    const minX=Math.min(x0,x1)+pad, minZ=Math.min(z0,z1)+pad
    const maxX=Math.max(x0,x1)-pad, maxZ=Math.max(z0,z1)-pad
    k.assert(minX<maxX && minZ<maxZ,'Insufficient walkable floor')
    intervals.push([minX,minZ,maxX,maxZ])
  }
  function wall(face,fixed,a,b,open=[],style='log',wash=0) {
    const nx = face==='east'?1:face==='west'?-1:0
    const nz = face==='front'?1:face==='back'?-1:0
    const axis = nz||-nx, len=Math.abs(b-a)
    const g=k.group(face+' · '+style,nz?[mid(a,b),Y,fixed]:[fixed,Y,mid(a,b)],[0,Math.atan2(nx,nz),0])
    // When the roof is lifted for the plan view, simultaneously remove
    // high infill and the tops of frames so the plan reads at door level.
    const heads=k.group(face+' upper courses',g.position.toArray(),[0,g.rotation.y,0],roof)
    const timber = style==='log'
    const brick = style==='brick'
    const plank = style==='shed'
    const row = top/12
    const cells=open.map(([at,width,kind])=>{
      const center=(at-mid(a,b))*axis
      const small=kind==='vent',win=kind==='window'||kind==='flowers'
      const gate=kind==='gate',pipe=kind==='flue'
      let y=small?1.32:win?(brick?.82:.846):pipe?.57:0
      let h=small?.39:win?(brick?1.19:.94):gate?2.13:pipe?.14:1.96
      if(timber && !pipe){
        y=Math.round(y/row)*row
        h=Math.round(h/row)*row
      }
      const o=k.group(kind,[center,y,0],undefined,g)
      if (win) glazing(k,o,width,h,style,tint,kind==='flowers')
      else if(small){
        box(k,o,'vent casing','beam',0,-.027,.087,width+.15,.07,.072)
        for(let i=1;i<=4;i++) box(k,o,'vent slat','walnut',(i/5-.5)*width,h*.5,0,.033,h,.054)
      } else if(pipe) {
        // Heat conduit through the party wall, left and right sockets at .64 m.
        const tube=[[.06,-.13],[.065,-.13],[.065,.13],[.06,.13],[.06,-.13]]
        k.lathe('heat duct','iron',[0,.07,0],tube,o).rotation.x=PI/2
        for(const s of signs) k.torus('duct collar','steel',[0,.07,.11*s],.076,.014,undefined,o)
      } else {
        door(k,o,width,h,gate,tint,kind!=='passage'&&kind!=='bay')
        const side=(width-.17)*.5-.25
        k.assert(side>.04 && h>=1.85,'Door clearance')
        const approach=.76
        if(nz)rect(at-side,fixed-approach,at+side,fixed+approach,0)
        else rect(fixed-approach,at-side,fixed+approach,at+side,0)
      }
      const caps=o.children.filter(part=>/^(lintel|window head|drip cap|glazing bar|glass|casement post|inner window head|curtain|rail bracket|rail finial|gathered linen|sash plate|casement lever)/.test(part.name)||
        (part.name.startsWith('sash rail') && part.position.y>h/2))
      if(caps.length) {
        const parent=k.group('upper '+kind,[center,y,0],undefined,heads)
        parent.add(...caps)
      }
      return {l:center-width/2,r:center+width/2,y,t:y+h}
    }).sort((p,q)=>p.l-q.l)
    let prev=-len/2
    for(const c of cells) {
      k.assert(c.l>prev+.065 && c.r<len/2-.065 && c.t<=top,'Openings cross a jamb or wall end')
      prev=c.r
    }
    // Split by sill/head and course. No board runs through a door or window.
    const levels=timber ? Array.from({length:13},(_,i)=>i*row) :
      [...new Set([0,top,...cells.flatMap(c=>[c.y,c.t])])].sort((x,y)=>x-y)
    for(let j=1;j<levels.length;j++) {
      const lo=levels[j-1],hi=levels[j],y=mid(lo,hi), ht=hi-lo
      const piece=lo>=1.285?heads:g
      const cut=cells.filter(c=>c.y<y&&c.t>y)
      for(let i=0;i<=cut.length;i++) {
        const left=i?cut[i-1].r:-len/2, right=i<cut.length?cut[i].l:len/2
        const x=mid(left,right),w=right-left
        if(timber) {
          const coated=j<=wash
          const mat=coated?'lime':j===1?'walnut':k.rand()>.92?'wood':k.rand()>.72?'walnut':'beam'
          box(k,piece,'hewn course',mat,x,y-.0055,0,w,ht-.011,.209)
          box(k,piece,'chinking',coated?'plaster':'#745f4b',x,hi-.0055,0,w,.011,.175)
          if(!coated) {
            // Tapered weather checks on exposed log faces. They stay within
            // their own course and stop at the sawn edges of the openings.
            const {face,finish}=polygons(k,piece)
            const checks=Math.floor(w*.73+k.rand())
            for(let j=0;j<checks;j++) {
              const run=Math.min(w*.52,.18+k.rand()*.79)
              const start=left+(w-run)*k.rand(), yy=y+(k.rand()-.5)*.12
              const drift=.018*(k.rand()-.5),dy=.002+.006*k.rand()
              face('#423224',[start,yy,.1054],[start+.39*run,yy-dy,.1054],
                [start+run,yy+drift,.1054],[start+.28*run,yy+.002,.1054])
            }
            // Keep one AABB per cut length so checks on opposite sides of
            // a jamb can never bridge the aperture during collision tests.
            finish('timber checks')
          }
        } else if (plank) {
          const count=Math.ceil(w/.192)
          for(let n=0;n<count;n++) {
            box(k,piece,'shed board',n%5===0?'wood':'beam',left+w*(n+.5)/count,y,0,w/count-.004,ht,.114)
          }
          if(ht>.32) for(const ys of [lo+.082,hi-.082]) box(k,piece,'ledger','walnut',x,ys,-.08,w,.092,.046)
        } else {
          box(k,piece,'wall core',style==='partition'?'plaster':'lime',x,y,0,w,ht,.21)
        }
      }
    }
    if(brick) {
      box(k,heads,'cornice','cream',0,top-.119,.123,len,.124,.047)
      box(k,heads,'eaves band',tint,0,top-.044,.122,len,.038,.05)
    }
    if(timber && wash<12) {
      // Dovetailed exposed log ends project in alternating courses.
      for(const s of signs) for(let i=1;i<12;i+=2) {
        const stock=.105+.044*k.rand()
        const notch=i*row>=1.285?heads:g
        box(k,notch,'projecting corner notch',i<wash?'plaster':'oak',s*(len/2-.067),row*(i+.5),.1+stock/2,.175,row-.014,stock)
        if(i>=wash)box(k,notch,'notch end grain',k.rand()>.54?'endgrain':'wood',s*(len/2-.067),row*(i+.5),.10+stock,.165,row-.026,.012)
      }
    }
  }
  return {wall, rect}
}

// Batched roof facets keep individual tile and thatch edges at village scale.
// Vertex order follows the top of a roof patch, with flipped soffit below it.
function polygons(k,parent) {
  const sets=new Map()
  function face(mat,p,q,r,s,uv=[[0,0],[1,0],[1,1],[0,1]]) {
    if(!sets.has(mat)) sets.set(mat,{vertices:[],tex:[]})
    const {vertices,tex}=sets.get(mat)
    vertices.push(...p,...q,...r)
    tex.push(...uv[0],...uv[1],...uv[2])
    if(s) {
      vertices.push(...p,...r,...s)
      tex.push(...uv[0],...uv[2],...uv[3])
    }
  }
  function finish(name) {
    for(const [mat,{vertices,tex}] of sets) {
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
      geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
      geo.computeVertexNormals()
      k.mesh(name+' · '+mat,mat,geo,undefined,undefined,parent)
    }
  }
  return {face,finish}
}
const point=(x,y,z)=>[x,y,z]
const raise=(p,h)=>[p[0],p[1]+h,p[2]]
const mix=(a,b,t)=>[a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t,a[2]*(1-t)+b[2]*t]
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])

export function roofer(k,g,cover) {
  const reeds=cover==='thatch', tiled=cover==='terracotta'
  const thickness=reeds?.29:.128
  const {face,finish}=polygons(k,g)
  const choices = reeds ? ['thatch','thatch','thatch','#a58a5b','#9f8455'] :
    tiled ? ['terracotta','terracotta','#9a4e34','#ac5c3c','#96462f'] :
      ['shingle','shingle','#625343','#715e4f','#776456','#62554b']
  const weathered=reeds?['#917650','#9a7a51','#866f49']:tiled?['#874631','#834331','#9a4e34']:
    ['#564c41','#574c3d','#605746']
  function plane(a,b,c,d) {
    const wa=distance(a,b), wb=distance(c,d)
    const cross=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])
    k.assert(Math.abs(cross)>.01 && c[1]>a[1],'Roof slope collapsed')
    if(cross<0){ [a,b]=[b,a]; [c,d]=[d,c] }
    const run=Math.abs(cross)/wa
    const pitchLength=Math.hypot(run,c[1]-a[1])
    // c sits above b, d above a. A hip converges at a single ridge point.
    function row(t) { return [mix(a,d,t),mix(b,c,t)] }
    const n=Math.max(1,Math.round(pitchLength/(reeds?.88:tiled?.315:.26)))
    const width=reeds?.085:tiled?.198:.145
    const sub=raise(a,-thickness), end=raise(b,-thickness)
    const high=raise(c,-thickness),far=raise(d,-thickness)
    face('walnut',a,b,c,wb?d:null)
    face('beam',end,sub,far,wb?high:null)
    face(reeds?'thatch':'beam',sub,end,b,a)
    if(reeds) {
      // The ends of tightly packed sheaves form the thick, uneven eave.
      const tufts=Math.ceil(wa/.044)
      const dx=-(b[2]-a[2])/wa,dz=(b[0]-a[0])/wa
      for(let i=0;i<tufts;i++) {
        const len=.016+.062*k.rand()
        const p=mix(a,b,i/tufts),q=mix(a,b,(i+1)/tufts)
        const tip=t=>[t[0]+dx*len,t[1]-thickness-.009-.063*k.rand(),t[2]+dz*len]
        const vp=tip(p),vq=tip(q)
        const mat=choices[Math.floor(k.rand()*choices.length)]
        face(mat,p,q,vq,vp,[[0,0],[0,.07],[.4,.07],[.4,0]])
        face('thatch',raise(p,-thickness),raise(q,-thickness),vq,vp)
      }
    }
    // At a gable or shed end this is the visible bargeboard.
    if(Math.abs((b[0]-a[0])*(c[0]-b[0])+(b[2]-a[2])*(c[2]-b[2]))<1e-5)
      face('walnut',end,high,c,b)
    if(Math.abs((b[0]-a[0])*(d[0]-a[0])+(b[2]-a[2])*(d[2]-a[2]))<1e-5)
      face('walnut',far,sub,a,d)
    const phase=k.rand()*PI*2
    for(let j=0;j<n;j++) {
      const [l,r]=row(j/n), [u,v]=row((j+1)/n)
      const count=Math.max(1,Math.round(Math.max(distance(l,r),distance(u,v))/width))
      const tip=!wb&&j===n-1
      // Break the bond between courses. Keep the first and last pieces
      // clipped to the hip and the valley, even on the mirrored return.
      let edge=0
      for(let i=0;i<count;i++) {
        const left=edge
        edge=i===count-1?1:(i+1-(j%2?.46:0)+(k.rand()-.5)*(tiled?.035:.24))/count
        const right=edge-.012/count
        const base=raise(mix(l,r,left),0), tail=raise(mix(l,r,right),0)
        const h=(reeds?.036:tiled?.025:.02)+k.rand()*(reeds?.058:.013)
        const p=raise(base,h), q=raise(tail,h+(k.rand()-.5)*(reeds?.049:.008))
        const y=tip?.012:h*.16
        const r1=raise(mix(u,v,right),y),l1=tip?null:raise(mix(u,v,left),y)
        // Correlate darkening across adjacent pieces in drainage streaks.
        const run=left*wa, wet=.15+.11*Math.sin(1.9*run+phase)+.082*Math.cos(run*7+j*.21)
        const tones=k.rand()<wet+(j===0?.17:0)?weathered:choices
        const mat=tones[Math.floor(k.rand()*tones.length)]
        const origin=k.rand(), span=reeds?.72:tiled?1.35:1.4
        const du=pitchLength/n/span, dv=width/span
        face(mat,p,q,r1,l1,[[origin,0],[origin,dv],[origin+du,dv],[origin+du,0]])
        face(reeds?'thatch':tiled?'brick':'walnut',base,tail,q,p)
        // Narrow, half-rounded overlap on pantiles; vertical tied reeds on thatch.
        if(tiled||reeds) {
          const fraction=tiled?.18:.45
          const first=raise(mix(p,q,fraction),tiled?.027:.012)
          const last=tip?r1:raise(mix(l1,r1,fraction),tiled?.027:.011)
          const foot=mix(p,q,fraction*2), top=tip?r1:mix(l1,r1,fraction*2)
          if(tiled){
            // Rounded roll above the adjoining tile. A closed lower end
            // gives each tile its own broken highlight at the gutter edge.
            const lip=raise(mix(p,q,fraction*.46),.021)
            const back=tip?r1:raise(mix(l1,r1,fraction*.46),.021)
            face(mat,p,lip,back,tip?null:l1)
            face(mat,lip,first,last,tip?null:back)
            face('brick',p,lip,first,foot)
          } else face(mat,p,first,last,tip?null:l1)
          face(mat,first,foot,top,tip?null:last)
        }
      }
    }
    const supports=Math.ceil(wa/.79)
    if(!reeds) for(let i=0;i<supports;i++) {
      const t=(i+.5)/supports
      k.beam('rafter tail','oak',raise(mix(a,b,t),-thickness-.036),
        raise(mix(mix(a,b,t),mix(d,c,t),Math.min(1,.61/run)),-thickness-.036),.093,.097,g)
    }
  }
  function ridge(a,b) {
    const radius=reeds?.136:tiled?.103:.078
    k.rod('ridge capping',reeds?'straw':tiled?'terracotta':'beam',raise(a,.032),raise(b,.032),radius,g,10)
    if(tiled) {
      const count=Math.ceil(distance(a,b)/.39)
      for(let i=0;i<count;i++) {
        const p=mix(a,b,i/count),q=mix(a,b,(i+.99)/count)
        const mat=choices[Math.floor(k.rand()*choices.length)]
        const arch=(pt,j,r)=>[pt[0],pt[1]+.027+r*Math.sin(j*PI/8),pt[2]+r*Math.cos(j*PI/8)]
        for(let j=0;j<8;j++){
          face(mat,arch(p,j,.128),arch(q,j,.111),arch(q,j+1,.111),arch(p,j+1,.128))
          face('brick',arch(p,j,.128),arch(p,j,.098),arch(p,j+1,.098),arch(p,j+1,.128))
        }
      }
    }
    if(reeds) {
      const count=Math.ceil(distance(a,b)/.79)
      for(let i=1;i<count;i++) {
        const t=i/count
        k.rod('ridge band','rope',raise(mix(a,b,t-.004),.032),raise(mix(a,b,t+.004),.032),radius+.008,g,10)
        if(a[1]===b[1] && i%2===1) {
          const [x,y,z]=mix(a,b,t), alongX=Math.abs(b[0]-a[0])>.001
          for (const s of signs) {
            const peg=extent=>[x+(alongX?s*.023:s*extent),y+.115-extent,z+(alongX?s*extent:s*.023)]
            k.rod('ridge pin','beam',peg(-.215),peg(.61),.03,g,7)
          }
        }
      }
    }
  }
  return {plane,ridge,finish,thickness}
}

// A continuous L roof uses equal spans and a common ridge elevation. The valley
// and hip run to the same elbow, so flipping the yard cannot leave a gap.
function roof(k,g,opts) {
  const {x0,x1,back,depth,top,pitch,frontHip=0,wing=0,cover,over=.43}=opts
  const r=roofer(k,g,cover)
  const sign=Math.sign(x1-x0), l=x0-sign*over, b=x1+sign*over
  const h=depth/2+over, z=back+depth/2
  const rise=Math.tan(pitch*PI/180)
  const y=Y+top+r.thickness+.084-over*rise
  const crest=y+h*rise
  const start=point(l+sign*frontHip,crest,z)
  const stop=point(wing?b-sign*h:b,crest,z)
  const nw=point(l,y,z-h), ne=point(b,y,z-h), sw=point(l,y,z+h)
  const valley=point(b-sign*2*h,y,z+h)
  const se=wing?valley:point(b,y,z+h)
  k.assert(sign*(stop[0]-start[0])>1,'Roof ridge too short')
  r.plane(nw,ne,stop,start)
  r.plane(sw,se,stop,start)
  r.ridge(start,stop)
  if(frontHip) {
    r.plane(nw,sw,start,start)
    r.ridge(nw,start);r.ridge(sw,start)
  }
  if(wing) {
    const tip=point(stop[0],crest,z+h+wing-h)
    const out=point(b,y,z+h+wing), inside=point(valley[0],y,z+h+wing)
    k.assert(tip[2]>valley[2],'The return roof needs a straight run')
    r.plane(ne,out,tip,stop)
    r.plane(valley,inside,tip,stop)
    r.plane(out,inside,tip,tip)
    r.ridge(stop,tip);r.ridge(ne,stop);r.ridge(out,tip);r.ridge(inside,tip)
    k.rod('valley flashing','iron',valley,stop,.055,g,10)
  }
  // End walls fit the underside exactly. Vertical gable planks and trusses.
  const ends=frontHip?[]:[x0]
  if(!wing) ends.push(x1)
  for (const x of ends) {
    const free=depth/2, n=Math.ceil(depth/.154)
    const outside=x===x0?-sign:sign
    const set=polygons(k,g)
    const skin=cover==='terracotta'?'lime':'wood'
    for(let i=0;i<n;i++) {
      const za=z-free+i*depth/n,zb=z-free+(i+1)*depth/n
      const e=Y+top
      const outer=x+outside*.083
      const ya=e+.084+(free-Math.abs(za-z))*rise,yb=e+.084+(free-Math.abs(zb-z))*rise
      set.face(skin,[outer,e,za],[outer,e,zb],[outer,yb,zb],[outer,ya,za])
      if(i%2===0)box(k,g,'gable batten',skin==='lime'?'cream':'oak',x+outside*.096,(ya+e)/2,za,.032,ya-e,.038)
    }
    set.finish('gable')
    for(const s of signs) {
      k.beam('raking bargeboard',skin==='lime'?'redwood':'walnut',[x+outside*(over+.012),y-.05,z+s*h],
        [x+outside*(over+.012),crest-.05,z],.077,.184,g)
    }
    box(k,g,'gable tie','beam',x+outside*.119,Y+top,z,.118,.168,depth+.17)
    const cy=Y+top+depth*.164*rise
    box(k,g,'loft vent','soot',x+outside*.126,cy,z,.035,.53,.49)
    for(let i=-2;i<=2;i++)box(k,g,'loft louvre','walnut',x+outside*.152,cy+i*.10,z,.09,.043,.54)
  }
  const count=Math.ceil(Math.abs(x1-x0)/.87)
  for(let i=0;i<=count;i++) {
    box(k,g,'hewn tie beam','beam',x0+(x1-x0)*i/count,Y+top-.074,z,.127,.148,depth+.24)
  }
  if(wing) {
    const bays=Math.ceil(wing/.87)
    for(let j=1;j<=bays;j++)box(k,g,'return tie beam','beam',stop[0],Y+top-.074,z+depth/2+j*wing/bays,depth+.24,.148,.127)
  }
  r.finish('roof covering')
  return crest
}

// Individual flat stones on a rubble footing. Divide the floor at the actual
// room boundaries so adding a longer barn never stretches the boards inside.
function foundation(k,a,b,z0,z1,omitBack=false) {
  const g=k.group('stone footing')
  const l=Math.min(a,b),r=Math.max(a,b),cx=mid(a,b),cz=mid(z0,z1)
  box(k,g,'base course','#685f51',cx,.119,cz,r-l+.23,.238,z1-z0+.23)
  const masonry=polygons(k,g)
  function ashlar(horizontal,side,start,end) {
    const outward=Math.sign(side-(horizontal?cz:cx))
    const pos=(x,y,o)=>horizontal?[x,y,side+outward*o]:[side+outward*o,y,x]
    const rock=(a,b,lo,hi)=>{
      const shade=['#796e61','#908576','#a69a88','stone','stone','stone'][Math.floor(k.rand()*6)]
      const cut=()=>.012+k.rand()*.037, depth=.034+.031*k.rand()
      const edge=[[a+cut(),lo],[b-cut(),lo],[b,lo+cut()],[b,hi-cut()],
        [b-cut(),hi],[a+cut(),hi],[a,hi-cut()],[a,lo+cut()]]
      const face=edge.map(([x,y])=>pos(x,y,depth+.012*k.rand()))
      const core=edge.map(([x,y])=>pos(x,y,-.009))
      const center=pos(mid(a,b),mid(lo,hi),depth+.022)
      for(let j=0;j<8;j++){
        const i=(j+1)%8
        masonry.face(shade,face[j],face[i],center)
        masonry.face(shade,face[i],face[j],core[j],core[i])
      }
    }
    for(let a=start;a<end;){
      let b=a+.27+.46*k.rand()
      if(b>end-.28)b=end
      if(k.rand()>.62){
        rock(a,b-.009,.002,.109)
        rock(a,b-.009,.118,.232)
      }else rock(a,b-.009,.002,.218+.021*k.rand())
      a=b
    }
  }
  if(!omitBack) ashlar(true,z0-.112,l,r)
  ashlar(true,z1+.112,l,r)
  for(const s of [l-.112,r+.112])ashlar(false,s,z0,z1)
  masonry.finish('fieldstone')
}
function floor(k,a,b,z0,z1,type) {
  const g=k.group('floor · '+type)
  const len=Math.abs(b-a)
  const height=Y-.238
  const t=type==='oak'||type==='pine'
  const count=t?Math.ceil(len/.257):1
  for(let i=0;i<count;i++) {
    const x=a+(b-a)*((i+.5)/count)
    box(k,g,t?'floorboard':'floor surface',type,x,Y-height/2,mid(z0,z1),len/count-(t?.0035:0),height,z1-z0)
  }
}
function step(k,x,z,w) {
  const g=k.group('entry step')
  box(k,g,'lower tread','stone',x,.078,z+.43,w+.44,.156,.37)
  box(k,g,'upper tread','stone',x,.147,z+.2,w+.29,.294,.305)
}

// These fittings are reconstruction options. Leave the heating socket,
// walking envelope and editable furnishings independent of their geometry.
function pegs(k,x,z,tint) {
  const g=k.group('wall pegs',[x,Y+1.75,z])
  box(k,g,'peg rail','oak',0,0,0,1.33,.109,.042)
  box(k,g,'narrow shelf','pine',0,.071,.066,1.39,.047,.197)
  box(k,g,'shelf lip',tint,0,.1,.159,1.41,.048,.016)
  for(const s of signs) {
    k.beam('shelf bracket','oak',[s*.61,-.124,-.012],[s*.61,.052,.124],.037,.042,g)
    k.cyl('rail screw','iron',[s*.556,0,.025],.01,.011,.011,[PI/2,0,0],g,7)
  }
  for(let i=-2;i<=2;i++) {
    k.rod('coat peg','walnut',[i*.213,-.012,.013],[i*.213,.018,.126],.013,g,8)
    k.cyl('peg stop','oak',[i*.213,.018,.121],.021,.018,.023,[PI/2,0,0],g,10)
  }
}

// Layered billet ends in the shelter of the eaves. Offset courses by half
// a diameter so the stack rests on the two neighbouring logs below.
function woodStore(k,x,z,long) {
  const g=k.group('drying stack',[x,0,z])
  const n=long?12:9, pitch=.144, rows=long?7:5
  for(const s of signs) {
    box(k,g,'stack runner','beam',0,.057,s*.17,pitch*n+.16,.114,.082)
    box(k,g,'stack stay','walnut',s*(n*pitch*.5+.019),.057*rows,.17,.065,.114*rows,.075)
  }
  for(let j=0;j<rows;j++) for(let i=0;i<n-j;i++){
    if(j===rows-1 && i>1 && k.rand()<.32)continue
    const u=(i-(n-j-1)/2)*pitch
    const h=.184+j*.121, r=.067+k.rand()*.008
    const length=.48+k.rand()*.108
    const rot=[PI/2,k.rand()*PI,0]
    k.cyl('billet bark',k.rand()>.45?'beam':'walnut',[u,h,length*.5-.242],r,r+.004,length,rot,g,8)
    k.cyl('split face',k.rand()>.53?'endgrain':'pine',[u,h,length-.242],r-.011,r-.009,.006,rot,g,8)
  }
}

function stack(k,roof,x,z,top,cap,brick) {
  const g=k.group('flue and chimney',[x,0,z],undefined,roof)
  const base=Y+top-.25
  const h=cap-base
  box(k,g,'smoke shaft',brick?'brick':'plaster',0,base+h/2,0,.49,h,.54)
  if(brick) {
    for(let i=0;i<5;i++) {
      const y=cap-.069-i*.129
      const q=(i%2)*PI/2
      for(const s of signs) {
        k.box('chimney brick','brick',[s*.137*Math.cos(q),y,s*.137*Math.sin(q)],[.268,.114,.569],[0,q,0],g)
      }
    }
  }
  for(const side of signs){
    box(k,g,'chimney cap','stone',0,cap+.055,side*.24,.68,.11,.154)
    box(k,g,'chimney cap','stone',side*.263,cap+.055,0,.154,.11,.326)
  }
  box(k,g,'dark chimney throat','soot',0,cap+.002,0,.37,.022,.325)
}
// The hall separates living and service spaces. The pantry opens off the back
// of the hall. This is one defensible arrangement, not a parcel survey.
function logFarm(p,k,house,g,isL) {
  const sign=isL&&p.side?-1:1
  const depth=p.span, arm=isL?p.wing:0
  const z=-arm/2, back=z-depth/2, front=z+depth/2
  const pantry=back+1.95
  const width=p.room+p.hall+(isL?depth:p.stable)
  const start=-sign*width/2, split=start+sign*p.room, elbow=split+sign*p.hall
  const end=-start
  const hallX=mid(split,elbow), gateZ=mid(pantry,front)
  const bayX=mid(elbow,end)
  const top=isL?2.82:2.65
  const tint=isL?(p.variant===2?'redwood':'sage'):['blue','sage','blue'][p.variant]
  const thin=halfWall
  const wash=isL?0:p.wash
  const {wall,rect}=walls(k,house,top,tint,g)
  const ownFace=sign>0?'west':'east',remoteFace=sign>0?'east':'west'
  const gateWidth=isL?1.10:p.gate
  // In the Frička gallery a narrow pedestrian door sits next to the larger
  // entrance (BK-016). BK-013 motivates a separate rear route past the pantry.
  const gateX=isL?hallX:hallX+.56
  const storeEnd=isL?elbow:elbow-1.55
  const storeX=mid(split,storeEnd)
  const serviceX=mid(storeEnd,elbow)
  foundation(k,start,end,back,front)
  floor(k,start,split,back,front,isL?'pine':'dirt')
  floor(k,split,elbow,back,front,'dirt')
  floor(k,elbow,end,back,front,isL?'dirt':'stone')
  rect(start,back,split,front)
  rect(split,back,storeEnd,pantry)
  if(!isL) rect(storeEnd,back,elbow,pantry+.96)
  rect(split,pantry,elbow,front)
  rect(elbow,back,end,front)
  // Keep the main dwelling width independent of the attached farm buildings.
  wall(ownFace,start,back+thin,front-thin,[[z-1.27,.72,'window'],[z+1.27,.72,'window']],'log',wash)
  wall('front',front,start-sign*thin,split,[[start+sign*1.61,.72,'window']],'log',wash)
  wall('back',back,start-sign*thin,split,[],'log',wash)
  const doors = isL ? [[gateX,gateWidth,'door']] :
    [[gateX,gateWidth,'gate'],[gateX-gateWidth/2-.695,.86,'door']]
  wall('front',front,split,elbow,doors)
  wall('back',back,split,elbow,isL ? [[storeX,.39,'vent']] :
    [[storeX,.39,'vent'],[serviceX,.9,'door']])
  wall('front',pantry,split+sign*thin,storeEnd-sign*thin,[[storeX,.90,'passage']])
  if(!isL) {
    wall('east',storeEnd,back+thin,pantry+thin)
    k.assert(gateX+gateWidth/2<elbow-.145 && gateX-gateWidth/2-1.125>split+.145,'Hall gate margins')
    const stairs=k.group('rear step',[serviceX,0,back],[0,PI,0])
    box(k,stairs,'rear tread','stone',0,.109,.325,1.21,.218,.426)
  }
  wall(remoteFace,split,back+thin,front-thin,[[gateZ,.97,'passage']],'log',wash)
  wall(ownFace,elbow,back+thin,front-thin,[[gateZ,1.02,'passage']])
  wall('back',back,elbow,end+sign*thin,[[bayX,.51,'vent']])
  wall(remoteFace,end,back+thin,front-thin,[[z,.47,'vent']])
  for(const s of signs) {
    const limit=isL&&s===1?elbow:end
    box(k,g,'crowning wall plate','walnut',mid(start,limit),Y+top-.064,z+s*depth/2,Math.abs(limit-start)+.35,.128,.24)
  }
  step(k,hallX,front,gateWidth+(isL?0:1.12))
  // Lime coating on the inside of the living room, cut to the same openings.
  const layer=k.group('living room finish')
  const faceZ=front-.112
  const left=start+sign*thin, right=split-sign*thin
  const wallHt=top
  const row=top/12, base=row*Math.round(.846/row)
  const head=base+row*Math.round(.94/row)
  const winX=start+sign*1.61
  woodStore(k,mid(winX,split),front+.377,isL)
  pegs(k,winX,back+.138,tint)
  function skin(x0,x1,z0,z1,lo,hi){
    if(hi-lo<.001) return
    box(k,lo>=1.285?g:layer,'limewash','lime',mid(x0,x1),Y+mid(lo,hi),mid(z0,z1),
      Math.max(.013,Math.abs(x1-x0)),hi-lo,Math.max(.013,Math.abs(z1-z0)))
  }
  skin(left,right,back+.112,back+.112,0,wallHt)
  skin(left,right,faceZ,faceZ,0,base)
  skin(left,right,faceZ,faceZ,head,wallHt)
  skin(left,winX-sign*.36,faceZ,faceZ,base,head)
  skin(winX+sign*.36,right,faceZ,faceZ,base,head)
  const endFace=start+sign*.112
  const rear=back+thin, fore=front-thin
  skin(endFace,endFace,rear,fore,0,base)
  skin(endFace,endFace,rear,fore,head,wallHt)
  skin(endFace,endFace,rear,z-1.63,base,head)
  skin(endFace,endFace,z-.91,z+.91,base,head)
  skin(endFace,endFace,z+1.63,fore,base,head)
  const party=split-sign*.112
  skin(party,party,rear,gateZ-.485,0,wallHt)
  skin(party,party,gateZ+.485,fore,0,wallHt)
  skin(party,party,gateZ-.485,gateZ+.485,row*Math.round(1.96/row),wallHt)
  house.entry=[gateX,front+.52]
  house.inside=[gateX,front-.83]
  house.room=[split-sign*1.6,gateZ]
  house.rooms={living:[p.room-.21,depth-.21],hall:[p.hall-.21,depth-1.95-.21],pantry:[Math.abs(storeEnd-split)-.21,1.95-.21]}
  if(!isL) {
    wall('front',front,elbow,end+thin,[[bayX,1.32,'door']])
    step(k,bayX,front,1.32)
    const tableX=start+1.65, tableZ=front-2.12
    const benchZ=front-.55 // Keep the tallest back in front of the curtain folds.
    const ovenX=split-1.12, ovenZ=back+.742
    house.placements={'01':[tableX,tableZ,0],'02':[tableX,benchZ,PI],'09':[ovenX,ovenZ,0]}
    k.assert(tableX-1.03>left && benchZ+.25<fore && tableZ-.45>rear,'Dining group outside room')
    k.assert(benchZ-.64>tableZ+.76,'Pull-out bench intersects open drawer')
    k.assert(ovenX+.74<right && ovenX-.74>tableX+1.03 && ovenZ+.63<gateZ-.485,'Oven clearances')
    k.assert(ovenZ-.62>=back+.1185,'Oven outlet penetrates back wall')
    // The square throat above the appliance preserves its mounting point
    // without assigning a surviving chimney to the original building.
    const flue=k.group('smoke hood',[ovenX,Y,ovenZ],undefined,g)
    k.cyl('flared smoke hood','plaster',[0,2.13,-.13],.276,.53,.33,[0,PI/4,0],flue,4)
    box(k,flue,'wattle smoke throat','plaster',0,mid(2.295,top+.28),-.13,.39,top+.28-2.295,.39)
  } else {
    // Mirror the corner around the centre of the courtyard, leaving the
    // drawer, seat and approach to the living room facing the same way.
    const tableX=start+sign*1.65,tableZ=front-2.12,benchZ=front-.55
    house.placements={'01':[tableX,tableZ,0],'02':[tableX,benchZ,PI]}
    k.assert((tableX-left)*sign>1.03 && (right-tableX)*sign>1.03 &&
      benchZ+.25<fore && benchZ-.64>tableZ+.76 && tableZ-.45>rear,'Dining group clearance')
    const tail=front+arm
    const working=arm*.47
    foundation(k,elbow,end,front,tail,true)
    floor(k,elbow,end,front,front+working,'dirt')
    floor(k,elbow,end,front+working,tail,'oak')
    const main=k.group('return frame')
    // Open cross-ties and bays in the barn and cart shed.
    const run=arm/p.bays
    for(let j=0;j<=p.bays;j++) {
      const q=front+run*j
      for(const s of signs) {
        if(s===-sign && Math.abs(q-front-arm*.30)<1.12) continue
        const x=bayX+s*(depth/2-.18)
        box(k,main,'return post','walnut',x,Y+top/2,q,.154,top,.16)
        k.beam('knee brace','oak',[x,Y+top-.86,q],[x-s*.61,Y+top-.2,q],.11,.14,main)
      }
      box(k,main,'barn tie','oak',bayX,Y+top-.205,q,depth-.17,.14,.16)
    }
    // Bracket the open cart entrance, above both swept clearances.
    for(const s of signs){
      const x=bayX+s*(p.gate/2+.101)
      k.beam('cart bay brace','beam',[x,Y+2.01,tail+.124],[x+s*.58,Y+2.67,tail+.124],.094,.106,main)
      box(k,main,'cart jamb foot','stone',x,Y+.13,tail+.112,.186,.26,.187)
    }
    const a=front+thin,b=tail-thin
    wall(ownFace,elbow,a,b,[[front+arm*.30,1.94,'gate']],'shed')
    wall(remoteFace,end,a,b,[[front+arm*.36,.62,'vent'],[front+arm*.81,.62,'vent']],'shed')
    wall('front',tail,elbow-sign*thin,end+sign*thin,[[bayX,p.gate,'bay']],'shed')
    rect(elbow,front-.86,end,tail,.48)
    rect(bayX-p.gate/2,tail-.98,bayX+p.gate/2,tail+2.3,.38)
    house.cart={width:p.gate,axis:bayX,position:tail,depth:arm-working}
    k.assert(depth/2-.26>p.gate/2 && (arm-working)>3.1,'Cart shelter clearance')
    k.assert(p.gate>1.65+.2 && run>1.5,'Cart passage or bay too narrow')
    // The yard gate is between posts. No jamb stands in the cart path.
    // Left face at the elbow meets the wall of the hall; no seam across the turn.
    box(k,main,'elbow post','beam',elbow,Y+top/2,front,.23,top,.22)
  }
  const cover=p.variant===0?'thatch':'shingle'
  const crest=roof(k,g,{x0:start,x1:end,back,depth,top,pitch:p.pitch,frontHip:p.hip,wing:arm,cover})
  if(isL) stack(k,g,split-sign*.42,z,top,crest+.41,false)
  // Add the attic floor to the cutaway group so its removal reveals all rooms.
  const boards=Math.ceil(depth/.28)
  for(let i=0;i<boards;i++) {
    box(k,g,'loft decking','pine',hallX-sign*(p.room/2),Y+top+.032,
      back+depth*(i+.5)/boards,p.room+p.hall,.064,depth/boards-.003)
  }
}

function veranda(k,g,X,z,depth,top,tint) {
  const x0=X[0], x1=X[3], min=Math.min(x0,x1), max=Math.max(x0,x1)
  const outer=z+depth
  const posts=k.group('timber veranda')
  const header=Y+top-.692
  foundation(k,x0,x1,z+.11,outer,true)
  floor(k,x0,x1,z+.11,outer,'oak')
  const rafters=roofer(k,g,'terracotta')
  const y=header+.127, z0=z+.109, z1=outer+.205
  const lift=(z1-z0)*.185
  rafters.plane([min-.154,y,z1],[max+.154,y,z1],[max+.154,y+lift,z0],[min-.154,y+lift,z0])
  rafters.finish('veranda tiles')
  box(k,g,'porch ledger','beam',mid(x0,x1),y+lift-.18,z+.17,max-min+.22,.118,.126)
  box(k,g,'porch header',tint,mid(x0,x1),header-.099,outer-.104,max-min+.20,.181,.19)
  box(k,g,'painted fascia','cream',mid(x0,x1),header+.027,outer+.202,max-min+.37,.18,.033)
  box(k,g,'fascia edge',tint,mid(x0,x1),header-.038,outer+.22,max-min+.39,.034,.022)
  const count=Math.ceil((max-min)/.68)
  for(let i=0;i<=count;i++) {
    const x=min+(max-min)*i/count
    k.beam('porch rafter','oak',[x,y+lift-.17,z0],[x,y-.17,z1],.065,.091,g)
  }
  for(let i=0;i<X.length;i++){
    const x=X[i], postZ=outer-.104
    box(k,posts,'veranda post',tint,x,mid(Y,header-.19),postZ,.144,header-.19-Y,.144)
    box(k,posts,'post shoe','stone',x,Y+.12,postZ,.216,.24,.219)
    for(const j of [.31,1.04,header-Y-.34]) box(k,posts,'carved post ring','cream',x,Y+j,postZ,.178,.067,.178)
    box(k,posts,'porch capital','whitewood',x,header-.234,postZ,.216,.108,.204)
    for(const s of signs)box(k,posts,'panel moulding','cream',x+s*.053,mid(Y+1.07,header-.369),postZ+.076,.012,header-1.445-Y,.014)
    const inside=i===1||i===2
    for(const s of signs) if(x+s*.76>=min&&x+s*.76<=max) {
      k.beam('veranda brace',tint,[x+s*.055,header-.81,postZ],[x+s*.66,header-.165,postZ],.092,.099,posts)
      k.box('carved rosette','cream',[x+s*.36,header-.493,postZ+.062],[.111,.111,.022],[0,0,PI/4],posts)
    }
    if(i===0||i===2) {
      const other=X[i+1]
      const span=Math.abs(x-other)-.15
      const inward=Math.sign(other-x)
      const balusters=Math.round(span/.195)
      for(const jy of [.142,.814]) box(k,posts,'veranda rail',tint,mid(x,other),Y+jy,postZ,span,.086,.112)
      k.box('rail cap','oak',[mid(x,other),Y+.873,postZ],[span,.047,.149],undefined,posts,.012)
      for(let j=0;j<balusters;j++){
        const bx=x+inward*(.075+span*(j+.5)/balusters)
        box(k,posts,'picket','whitewood',bx,Y+.478,postZ,.104,.587,.029)
        box(k,posts,'picket trim',tint,bx,Y+.545,postZ+.018,.047,.05,.012).rotation.z=PI/4
      }
    }
    if(inside) {
      k.rod('carved drop',tint,[x,header-.18,postZ+.116],[x,header-.372,postZ+.116],.03,posts,8)
    }
  }
  step(k,mid(X[1],X[2]),outer,1.75)
}

function masonry(p,k,house,g) {
  const side=p.side?-1:1
  const depth=p.span
  const main=p.room+p.kitchen+p.pantry
  const start=-side*(main+p.stable)/2, end=-start
  const partition=start+side*p.room
  const pantry=partition+side*p.kitchen, farm=pantry+side*p.pantry
  const outer=side>0?'west':'east', inner=side>0?'east':'west'
  const front=depth/2, back=-front
  const entrance=mid(pantry,partition), x=mid(farm,end)
  const tint=['sage','blue','redwood'][p.variant]
  const top=3.155
  const {wall,rect}=walls(k,house,top,tint,g)
  const pipeZ=back+1.21, doorZ=front-.99
  foundation(k,start,end,back,front)
  floor(k,start,partition,back,front,'oak')
  floor(k,partition,pantry,back,front,p.variant===2?'terracotta':'pine')
  floor(k,pantry,farm,back,front,'pine')
  floor(k,farm,end,back,front,'dirt')
  pegs(k,mid(start,partition)+side*1.257,back+.121,tint)
  if(p.variant===2){
    const tiles=k.group('quarry tile joints',[entrance,Y+.0004,0])
    const n=Math.round(p.kitchen/.245),m=Math.round(depth/.245)
    for(let j=1;j<n;j++)box(k,tiles,'floor bed joint','#907761',(j/n-.5)*p.kitchen,0,0,.007,.001,depth)
    for(let j=1;j<m;j++)box(k,tiles,'floor cross joint','#907761',0,.0002,(j/m-.5)*depth,p.kitchen,.001,.007)
  }
  for(const [a,b] of [[start,partition],[partition,pantry],[pantry,farm],[farm,end]]) rect(a,back,b,front)
  wall(outer,start,back+halfWall,front-halfWall,[[-1.13,.89,'window'],[1.13,.89,'window']],'brick')
  wall('front',front,start-side*halfWall,farm,[
    [mid(start,partition),.98,'flowers'], [entrance,1.035,'door'],[mid(pantry,farm),.54,'vent']
  ],'brick')
  wall('back',back,start-side*halfWall,farm,[
    [mid(start,partition),.82,'window'], [entrance,.83,'window']
  ],'brick')
  wall(inner,partition,back+halfWall,front-halfWall,[[doorZ,.94,'passage'],[pipeZ,.14,'flue']],'partition')
  wall(outer,pantry,back+halfWall,front-halfWall,[[.12,.89,'passage']],'partition')
  wall(inner,farm,back+halfWall,front-halfWall,[],'partition')
  wall(inner,end,back+halfWall,front-halfWall,[[0,.6,'vent']],'shed')
  wall('front',front,farm,end+side*halfWall,[[x,1.41,'door']],'shed')
  wall('back',back,farm,end+side*halfWall,[],'shed')
  for(const at of [start,partition,pantry,farm]) {
    for(const s of signs) {
      box(k,k.root,'stucco pilaster','plaster',at,Y+top/2,s*(front+.117),.18,top,.059)
      box(k,k.root,'pilaster plinth','stone',at,Y+.112,s*(front+.142),.23,.224,.084)
    }
  }
  for(const [a,b] of [[start,partition],[partition,pantry],[pantry,farm]]) {
    box(k,k.root,'kitchen skirting','oak',mid(a,b),Y+.062,back+.119,Math.abs(b-a)-.209,.124,.031)
    box(k,g,'ceiling fillet','whitewood',mid(a,b),Y+top-.039,back+.141,Math.abs(b-a)-.209,.078,.092)
    box(k,g,'ceiling fillet','whitewood',mid(a,b),Y+top-.039,front-.141,Math.abs(b-a)-.209,.078,.092)
  }
  veranda(k,g,[start,partition,pantry,farm],front,p.porch,top,tint)
  step(k,x,front,1.41)
  const roofY=roof(k,g,{x0:start,x1:end,back,depth,top,pitch:p.pitch,cover:'terracotta'})
  // The damper belongs to the attached appliance. The duct position is a
  // model constraint, not a dimension from the 1916 account.
  house.heat={axis:[partition,Y+.64,pipeZ],bore:.12}
  const oven=partition-side*(.62+halfWall+.025)
  const range=partition+side*(.45+halfWall+.025)
  house.placements={'09':[oven,pipeZ,-side*PI/2],'10':[range,pipeZ,side*PI/2]}
  k.assert(Math.abs(range-oven)-.62-.45>.209,'Heating equipment intersects firewall')
  k.assert(Math.abs(pipeZ-doorZ)>.74+.47 && pipeZ-back>.74+halfWall,'Heating equipment doorway clearance')
  k.assert(p.porch>=1.035+.25,'Veranda door clearance')
  const travel=front+p.porch
  rect(start,front,farm,travel)
  rect(entrance-.54,travel-.6,entrance+.54,travel+.57,0)
  // The stable on this type has a separate entrance from the yard.
  // Link the foot of the porch stair to the stable via an outdoor path.
  rect(entrance-.39,travel+.36,entrance+.39,travel+1.48,0)
  rect(entrance,travel+.98,x,travel+1.73,0)
  rect(x-.31,front+.52,x+.31,travel+1.73,0)
  house.entry=[entrance,travel+.49]
  house.inside=[entrance,front-.76]
  house.room=[mid(start,partition),doorZ]
  house.rooms={best:[p.room-.21,depth-.21],kitchen:[p.kitchen-.21,depth-.21],pantry:[p.pantry-.21,depth-.21]}
  stack(k,g,partition,pipeZ,top,roofY+.24,true)
  box(k,g,'plastered ceiling','plaster',mid(start,farm),Y+top+.026,0,main,.052,depth)
}

export function build(id,p,k) {
  const g=k.group('roof')
  const house={floor:Y,walk:[],placements:{}}
  k.root.userData.house=house
  if(id==='H3') masonry(p,k,house,g)
  else if(id==='H1'||id==='H2') logFarm(p,k,house,g,id==='H2')
  else throw new RangeError('Unknown house '+id)
  // Viewpoints are on the navigable floor even when the plan is mirrored.
  const {walk}=house
  const contains=([x,z])=>walk.some(([l,b,r,f])=>x>=l&&x<=r&&z>=b&&z<=f)
  k.assert([house.entry,house.inside,house.room].every(contains),'Viewpoint outside walkable floor')
}
