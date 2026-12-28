import {present} from './rendering.js';
import * as T from 'three';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {clone} from './vendor/utils/SkeletonUtils.js';
import {readCast} from './assets/life/cast.js';

const labels = {face:'Face',hair:'Hair',shade:'Hair colour',outfit:'Clothing',action:'Motion'};
const tints = {natural:[1,1,1],chestnut:[1.65,.82,.54],dark:[.34,.36,.42],flax:[3.4,2.7,1.8]};
const base = './assets/life/cast/';
const limits = {
  man:['Watch the hairline and the fingers as the arms swing.','Všímajte si okraj vlasov a prsty pri pohybe rúk.'],
  woman:['The skirt can crease sharply. The ponytail moves with the head.','Sukňa sa môže ostro zalomiť. Cop sa pohybuje spolu s hlavou.'],
  child:['The child uses adult motion adapted to shorter limbs.','Pohyb dospelého je prispôsobený kratším končatinám dieťaťa.'],
  dog:['Check ear thickness and the movement of the tail.','Všímajte si hrúbku uší a pohyb chvosta.'],
  cow:['The hooves and weight transfer are approximate.','Tvar kopýt a prenos váhy sú približné.'],
  horse:['Check the tail and the weight on each hoof.','Všímajte si chvost a zaťaženie jednotlivých kopýt.'],
};

function expression(options,time,clip) {
  const phase = time/clip.duration;
  const blinkCycle = clip.duration/Math.max(1,Math.round(clip.duration/2.94));
  const blink = Math.max(0,1-Math.abs(time%blinkCycle-.41*blinkCycle)/.095);
  const smile = options.action==='laugh' ? .74+.15*Math.sin(phase*26*Math.PI) : options.action==='wave' ? .34 : .06;
  return [+(options.face==='angular'),+(options.face==='round'),blink,smile];
}

// glTF colour factors are bounded by one. Bake lighter hair into its diffuse
// texture on a private copy so a download never changes the live material.
function tinted(map,colour) {
  const {width,height}=map.image;
  const canvas=document.createElement('canvas');
  canvas.width=width;
  canvas.height=height;
  const ctx=canvas.getContext('2d');
  ctx.drawImage(map.image,0,0);
  const pixels=ctx.getImageData(0,0,width,height);
  const c=new T.Color();
  for(let i=0;i<pixels.data.length;i+=4) {
    const d=pixels.data;
    c.setRGB(d[i]/255,d[i+1]/255,d[i+2]/255,T.SRGBColorSpace).multiply(colour).convertLinearToSRGB();
    d[i]=255*c.r; d[i+1]=255*c.g; d[i+2]=255*c.b;
  }
  ctx.putImageData(pixels,0,0);
  return Object.assign(new T.CanvasTexture(canvas),{flipY:false,colorSpace:T.SRGBColorSpace});
}

async function exportLook(root,options,source) {
  const copy=clone(root),clip=source.clone();
  copy.traverseVisible(o=>{
    if (!o.isMesh) return;
    if (o.name.startsWith('Hair_')) {
      o.material=o.material.clone();
      if (options.shade!=='natural') {
        o.material.map=tinted(o.material.map,o.material.color);
        o.material.color.set(0xffffff);
      }
    }
    if (o.morphTargetDictionary) {
      const n=Math.ceil(clip.duration*30);
      const times=Array.from({length:n+1},(_,i)=>i*clip.duration/n);
      clip.tracks.push(new T.NumberKeyframeTrack(o.name+'.morphTargetInfluences',times,
        times.flatMap(t=>expression(options,t,clip))));
    }
  });
  const {GLTFExporter}=await import('./vendor/exporters/GLTFExporter.js');
  const exporter=new GLTFExporter();
  // The writer assumes the first joint in a skin is its root. MPFB joints are
  // alphabetized. Omit this optional hint and use the actual joint hierarchy.
  exporter.register(writer=>({afterParse(){
    for (const skin of writer.json.skins) delete skin.skeleton;
  }}));
  return exporter.parseAsync(copy,{binary:true,onlyVisible:true,animations:[clip]});
}

function controls(panel,entry,options,choose,play,seek) {
  const selects = {};
  for (const [key,choices] of Object.entries(entry.parameters)) {
    const label = document.createElement('label');
    label.textContent = labels[key];
    const select = selects[key] = document.createElement('select');
    select.id = 'cast-'+key;
    for (const [value,name] of Object.entries(choices)) select.add(new Option(name,value));
    select.value = options[key];
    select.onchange = () => {
      options[key] = select.value;
      choose(key==='action');
    };
    label.append(select);
    panel.append(label);
  }
  const transport = document.createElement('div');
  transport.className = 'transport';
  transport.innerHTML = `<button type="button"></button>
    <input type="range" id="cast-time" aria-label="Animation position" min="0" max="1000" step="1" value="0">
    <select aria-label="Playback speed"><option value="0.25">¼×</option><option value="0.5">½×</option>
    <option value="1" selected>1×</option><option value="1.5">1.5×</option></select>`;
  const [toggle,slider,speed] = transport.children;
  toggle.onclick = play;
  slider.oninput = () => seek(slider.valueAsNumber/1000);
  panel.append(transport);
  const review = document.createElement('details');
  review.innerHTML = '<summary>Review · Hodnotenie</summary><p>Study model. Close-ups still look rendered. Motion realism is unverified. '+
    limits[entry.id][0]+'</p><p lang="sk">Skúšobný model. Zblízka vidno, že ide o 3D model. Vierohodnosť pohybu zatiaľ nie je overená. '+
    limits[entry.id][1]+'</p>';

  if (entry.person) {
    const buttons = document.createElement('div');
    buttons.className = 'castChoices';
    buttons.innerHTML = '<button>Shuffle look</button><button>Reset look</button>';
    const defaults = readCast(entry);
    for (const [i,button] of Array.from(buttons.children).entries()) {
      button.onclick = () => {
        for (const [key,select] of Object.entries(selects)) if (key!=='action') {
          const values = Object.keys(entry.parameters[key]).filter(v=>v!==options[key]);
          options[key] = select.value = i ? defaults[key] : values[Math.floor(Math.random()*values.length)];
        }
        choose(false);
      };
    }
    panel.append(buttons);
  }
  panel.append(review);
  return {
    get speed() { return +speed.value; },
    update(playing,phase) {
      const text = playing ? 'Pause' : 'Play';
      if (toggle.textContent!==text) toggle.textContent = text;
      slider.value = Math.round(phase*1000);
    },
  };
}

export async function loadCast({entry,options,scene,camera,nav,renderer,notify,changed}) {
  const {scene:root,animations} = await new GLTFLoader().loadAsync(base+entry.id+'.glb');
  const mixer = new T.AnimationMixer(root);
  const meshes = [], shapes = [];
  const h = entry.height, depth = entry.length || h*.49, z = entry.id==='cow'?.46:entry.id==='dog'?.04:0;
  const radius = Math.max(h*1.18,depth*1.15);
  const bounds = new T.Box3(new T.Vector3(-h*.33,0,z-depth/2),new T.Vector3(h*.33,h,z+depth/2));
  let head,ui,mode,clip,time=0;
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.traverse(o=>{
    if (o.isBone && o.name.endsWith('Head')) head = o;
    if (!o.isMesh) return;
    meshes.push(o);
    if (o.morphTargetDictionary) shapes.push(o);
    o.castShadow = o.receiveShadow = true;
    o.frustumCulled = false;
    if (o.material.map) o.material.map.anisotropy = Math.min(8,renderer.capabilities?.getMaxAnisotropy() || 1);
    if (o.material.alphaTest) o.material.alphaToCoverage = true;
  });
  if (entry.person) root.userData.credit = 'MakeHuman CC0. The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.';
  else root.userData.license = await new T.FileLoader().loadAsync(base+'LICENSE.txt');
  const anchor = new T.Vector3(), delta = new T.Vector3();
  function pose() {
    mixer.setTime(time);
    const weights = expression(options,time,clip);
    for (const o of shapes) o.morphTargetInfluences.splice(0,4,...weights);
    root.updateMatrixWorld(true);
    if (mode==='face') {
      head.getWorldPosition(delta).sub(anchor);
      nav.orbit.target.add(delta);
      camera.position.add(delta);
      anchor.add(delta);
      camera.updateMatrixWorld();
    }
    renderer.shadowMap.needsUpdate = true;
    ui.update(playing,time/clip.duration);
  }
  function apply(restart) {
    for (const o of meshes) {
      if (o.name.startsWith('Hair_')) {
        o.visible = o.name==='Hair_'+options.hair;
        o.material.color.fromArray(tints[options.shade]);
      }
      if (/^(Outfit|Cuffs)_/.test(o.name)) o.visible = o.name.split('_').slice(1).join('_')===options.outfit;
    }
    if (restart) {
      mixer.stopAllAction();
      clip = T.AnimationClip.findByName(animations,entry.parameters.action[options.action]);
      mixer.clipAction(clip).reset().play();
      time = 0;
    }
    pose();
    notify();
  }
  function frame() {
    nav.set('orbit');
    const {orbit} = nav;
    const close = mode==='face', torso = mode==='detail';
    const dir = new T.Vector3(.28,.065,1);
    orbit.target.set(0,h*(torso?.658:.51),z);
    let height = h*1.37, width = entry.person ? h*1.12 : depth*1.24;
    if (close) {
      head.getWorldPosition(anchor);
      orbit.target.copy(anchor);
      orbit.target.y += h*(entry.person?.034:-.022);
      orbit.target.z += h*(entry.person?.027:.081);
      height = h*(entry.person?.296:.76);
      width = height*.77;
      dir.set(entry.person?.12:.74,.04,1);
    } else if (torso) {
      height = h*.76;
      width = h*.59;
    } else if (mode==='side') dir.set(1,.034,0);
    else if (mode==='front') {
      dir.set(0,.13,1);
      width = h*.85;
    } else if (!entry.person) dir.set(1,.18,.63);
    camera.fov = close ? 23 : 30;
    camera.clearViewOffset();
    const span = Math.max(height,width/camera.aspect);
    const distance = span/(2*Math.tan(camera.fov*Math.PI/360));
    orbit.maxDistance = radius*20;
    camera.position.copy(orbit.target).addScaledVector(dir.normalize(),distance);
    camera.lookAt(orbit.target);
    camera.updateProjectionMatrix();
    orbit.update();
  }
  function dispose() {
    mixer.stopAllAction();
    mixer.uncacheRoot(root);
    root.removeFromParent();
    const resources = new Set();
    for (const o of meshes) {
      resources.add(o.geometry);
      resources.add(o.material);
      if (o.skeleton) resources.add(o.skeleton);
      for (const m of Object.values(o.material)) if (m?.isTexture) resources.add(m);
    }
    for (const r of resources) {
      if (r.isTexture) r.image?.close?.();
      r.dispose();
    }
  }
  return {
    root,bounds,radius,frame,dispose,
    get filename(){return 'zborov-'+entry.id+'-'+options.action},
    get clips(){return [clip]},
    exportGLB:()=>exportLook(root,options,clip),
    get playing(){return playing},
    light({sun,sky,rim}){
      sun.position.set(-1.7,2.1,2.4).multiplyScalar(radius*.64).add(sun.target.position);
      sun.intensity = 2.3;
      sky.intensity = 1.85;
      rim.intensity = 1.9;
    },
    // The library owns its own controls and needs no hidden study DOM.
    start() {
      ui={speed:1,update(){}};
      apply(true);
      scene.add(root);
    },
    toggle(){playing=!playing;notify()},
    mount(panel) {
      ui = controls(panel,entry,options,restart=>{apply(restart);changed()},()=>{
        playing = !playing;
        ui.update(playing,time/clip.duration);
        notify();
      },phase=>{
        playing = false;
        time = phase*(clip.duration-1e-6);
        pose();
        notify();
      });
      apply(true);
      scene.add(root);
    },
    setup(view){mode=view},
    pick(){},
    draw(dt) {
      if (playing) {
        time = (time+dt*ui.speed)%clip.duration;
        pose();
      }
      present(renderer,scene,camera);
    },
  };
}
