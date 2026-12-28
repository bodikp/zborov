import * as T from 'three';
import { landscape } from './assets/scenes/landscapes.js';
import { random } from './assets/vegetation/geometry.js';
import { createGroundCover } from './assets/ground/field.js';
import { irregularGrain } from './assets/ground/grain.js';
import { forest, residentStand } from './forest.js';

import { createEarth } from './assets/scenes/orchard-earth.js';
import { createUnderstory } from './assets/ground/understory.js';
import { plantMargins } from './assets/scenes/plot-edges.js';
import { shelterbelt } from './assets/scenes/woodland.js';

const color = (hex) => new T.Color(hex);
const vec = (...p) => new T.Vector3(...p);
function surface(root, layout, cpu) {
  const {
    definition: { id, width, length },
    route,
    elevation,
    halfRoad,
  } = layout;
  const river = id === 'river',
    valley = id === 'valley',
    dense = id === 'forest';
  const rng = random(2473),
    ground = dense ? 0x757539 : river ? 0x87975a : 0x9daa50;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const g = canvas.getContext('2d');
  g.fillStyle = '#e4dfc7';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 43000; i++) {
    g.fillStyle = ['#70795654', '#faffde89', '#70634442', '#f5edcb89'][i % 4];
    g.fillRect(rng(0, 512), rng(0, 512), rng(0.65, 4.3), rng(0.68, 3));
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 4;
  function grid(w, l, nx, nz, project, material) {
    const geometry = new T.PlaneGeometry(w, l, nx, nz).rotateX(-Math.PI / 2);
    const { position: p, uv } = geometry.attributes,
      colors = [];
    for (let i = 0; i < p.count; i++) {
      const [x, y, z, c] = project(p.getX(i), p.getZ(i));
      p.setXYZ(i, x, y, z);
      uv.setXY(i, x * 0.21, z * 0.21);
      colors.push(c.r, c.g, c.b);
    }
    geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    const o = new T.Mesh(geometry, material);
    root.add(o);
    o.receiveShadow = true;
    return o;
  }
  const w = Math.max(140, width * 1.25),
    l = Math.max(140, length * 1.25);
  const turf = irregularGrain(new T.MeshLambertMaterial({ map, vertexColors: true }));
  grid(
    w,
    l,
    valley ? (cpu ? 132 : 240) : river ? 310 : dense && !cpu ? 380 : 106,
    valley ? (cpu ? 132 : 240) : river ? 480 : dense && !cpu ? 420 : 150,
    (x, z) => {
      const d = Math.abs(x - route(z)),
        bank = river && d < 8.1;
      const hill = valley && d > 100;
      const c = color(bank ? 0x988768 : hill ? 0x69783a : ground).lerp(
        color(0x526531),
        0.2 + 0.17 * Math.sin(x * 0.15 + Math.sin(z * 0.26)) * Math.cos(z * 0.13),
      );
      c.multiplyScalar(
        0.93 + 0.12 * Math.sin(x * 0.42 + z * 0.18) + 0.11 * Math.sin(z * 0.26) + rng(-0.11, 0.11),
      );
      return [x, elevation(x, z), z, c];
    },
    turf,
  );
  // Curved ribbons follow the path or stream. Mottled wheel tracks and a
  // centre strip keep the track readable from ground level.
  if (river) {
    const water = grid(
      14,
      l,
      24,
      240,
      (dx, z) => {
        const x = route(z) + dx;
        const c = color(0x386962).lerp(color(0x92c4ba), rng(0.1, 0.5) + 0.12 * Math.cos(z * 0.2));
        return [x, 0.015 + 0.018 * Math.sin(x * 5 + z * 4), z, c];
      },
      new T.MeshPhongMaterial({ vertexColors: true, specular: 0xaad7e0, shininess: 28 }),
    );
    water.name='Street · water';
    const {uv,position}=water.geometry.attributes;
    for(let i=0;i<uv.count;i++){
      const z=position.getZ(i);
      uv.setXY(i,.5+(position.getX(i)-route(z))/14,z);
    }
  } else {
    grid(
      halfRoad * 2,
      l,
      14,
      Math.max(130, Math.min(460, length)),
      (dx, z) => {
        const x = route(z) + dx * (dense ? .92+.045*Math.sin(z*2.7)+.04*Math.cos(6*z+dx) : 1),
          t = Math.abs(dx / halfRoad);
        const c = color(dense?0x937450:0xc7ab80).lerp(
          color(ground),
          dense ? Math.min(1,t**6+.18*rng()) : t > 0.9 ? 0.57 : t < 0.23 && id !== 'street' ? 0.43 : 0.04,
        );
        return [
          x,
          elevation(x, z) + (valley ? 0.29 : dense ? 0.057 : 0.035),
          z,
          c.multiplyScalar(rng(0.83, 1.08)),
        ];
      },
      turf,
    );
  }
}

// Repeated primitives are instanced for scale cues. These are illustrative
// buildings and fences, separate from future surveyed architectural assets.
function landmarks(root, { definition: { id }, elevation, route }) {
  const parts = [],
    rng = random(57);
  function beam(x, y, z, w, h, l, c, angle = 0, spin = 0) {
    const q = new T.Quaternion().setFromEuler(new T.Euler(0, spin, angle, 'YXZ'));
    parts.push([new T.Matrix4().compose(vec(x, y, z), q, vec(w, h, l)), color(c)]);
  }
  function fence(x, z, n, along) {
    const y = elevation(x, z);
    for (let i = 0; i < n; i++)
      beam(
        x + (along ? i * 0.19 : 0),
        y + 0.53,
        z + (along ? 0 : i * 0.19),
        0.112,
        rng(0.91, 1.1),
        0.11,
        i % 2 ? 0x895730 : 0x71482b,
      );
    for (const h of [0.23, 0.73])
      beam(
        x + (along ? n * 0.095 : 0),
        y + h,
        z + (along ? 0 : n * 0.095),
        along ? n * 0.19 : 0.075,
        0.095,
        along ? 0.075 : n * 0.19,
        0x5b3a23,
      );
  }
  function house(x, z, face) {
    const y = elevation(x, z),
      roof = [0x8e4229, 0x6f3930, 0x684d3b, 0x974f33][Math.floor(rng(0, 4))];
    beam(x, y + 1.53, z, 6.2, 3.32, 10.3, 0xe6dcc0);
    beam(x, y + 0.21, z, 6.28, 0.5, 10.4, 0x81725d);
    for (const s of [-1, 1]) {
      beam(x + s * 1.7, y + 4.32, z, 4.3, 0.21, 11.25, roof, -s * 0.61);
      for (let j = 0; j < 18; j++)
        beam(
          x + s * (1.68 + (0.01 * j) / 18),
          y + 4.38,
          z - 5.38 + 0.64 * j,
          4.22,
          0.095,
          0.059,
          0x663223,
          -s * 0.61,
        );
      for (let i = 0; i < 15; i++)
        beam(x, y + 3.24 + 0.145 * i, z + 5.08 * s, 6.14 - 0.392 * i, 0.151, 0.11, 0x885733);
    }
    beam(x + 1, y + 5.14, z - 2, 0.62, 2.2, 0.74, 0xab8a6e);
    beam(x + 1, y + 6.28, z - 2, 0.77, 0.19, 0.86, 0x81432b);
    for (const t of [-3.6, 0, 3.5]) {
      const xx = x + face * 3.14;
      if (!t) {
        beam(xx, y + 1.22, z, 0.11, 2.44, 1.19, 0x6d4c32);
        continue;
      }
      beam(xx, y + 1.88, z + t, 0.14, 1.44, 1.26, 0x30444a);
      for (const off of [-0.62, 0, 0.62])
        beam(xx + face * 0.09, y + 1.88, z + t + off, 0.085, 1.5, 0.076, 0xf8ebcf);
      for (const off of [-0.72, 0.15, 0.72])
        beam(xx + face * 0.09, y + 1.88 + off, z + t, 0.09, 0.09, 1.32, 0xeee8db);
    }
    for (const off of [-1.46, 1.46]) {
      beam(x + off, y + 1.82, z + 5.18, 1.24, 1.38, 0.13, 0x364845);
      beam(x + off, y + 1.82, z + 5.27, 0.084, 1.43, 0.075, 0xffefd9);
      beam(x + off, y + 1.99, z + 5.27, 1.25, 0.087, 0.075, 0xffefd9);
    }
  }
  if (id === 'garden') {
    fence(-9, -9, 96, true);
    fence(-9, -9, 93, false);
    fence(9, -9, 93, false);
    house(-3, -15, 1);
  }
  if (id === 'orchard') fence(-39, -36, 410, true);
  if (id === 'street' || id === 'valley') {
    for (let i = -6; i <= 6; i++)
      for (const sign of [-1, 1]) {
        const z = i * 18 + sign * 3;
        house(route(z) + sign * (id === 'street' ? 13 : 27), z, -sign);
        if (id === 'street') fence(sign * 8, z - 7, 63, false);
      }
  }
  if (id === 'forest') {
    for (let i = 0; i < 47; i++) {
      const a = (i * 2 * Math.PI) / 47,
        x = -8 + Math.sin(a) * 13,
        z = -29 + Math.cos(a) * 8;
      const h = rng(5, 7) + Math.max(0, 9 * Math.cos(a * 3));
      beam(x, elevation(x, z) + h / 2 - 1, z, 2.11, h + 2, 1.42, i % 2 ? 0xa39277 : 0xb4a38a, 0, a);
    }
  }
  if (!parts.length) return;
  const o = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshLambertMaterial(), parts.length);
  parts.forEach(([m, c], i) => {
    o.setMatrixAt(i, m);
    o.setColorAt(i, c);
  });
  o.receiveShadow = o.castShadow = true;
  root.add(o);
}

// The same CC0 daylight panorama is aligned with the active sun in every
// outdoor study. The procedural sky remains available for offline use.
export async function daylightSky(){
  const map=await new T.TextureLoader().loadAsync(
    new URL('./assets/scenes/kloofendal-sky.webp',import.meta.url).href
  ).catch(()=>null);
  if(map){
    map.colorSpace=T.SRGBColorSpace;
    map.wrapS=T.RepeatWrapping;
  }
  return map;
}

export function atmosphere(root, scene, sun, panorama = null) {
  const fog = new T.FogExp2(0xdee3d6, 0.0024);
  scene.fog = fog;
  const uniforms = {
    horizon: { value: fog.color },
    panorama: {value:panorama},
    zenith: { value: color(0x5994c4) },
    sunward: { value: vec() },
    cloud: { value: 0 },
  };
  const sky = new T.Mesh(
    new T.SphereGeometry(3900, 40, 20),
    new T.ShaderMaterial({
      uniforms,
      side: T.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader:
        'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader: `
    varying vec3 dir;
    uniform vec3 horizon, zenith, sunward;
    uniform sampler2D panorama;
    uniform float cloud;
    float rand(vec2 p){return fract(sin(dot(p,vec2(13.71,93.48)))*43167.152);}
    float noise(vec2 p){
      vec2 a=floor(p), b=fract(p);b=b*b*(3.-2.*b);
      return mix(mix(rand(a),rand(a+vec2(1,0)),b.x),mix(rand(a+vec2(0,1)),rand(a+1.),b.x),b.y);
    }
    void main(){
      vec3 v=normalize(dir);
      float t=max(v.y,0.), l=max(0.,dot(v,sunward));
      vec3 sky=mix(horizon,zenith,pow(t,.57));
      vec2 uv=v.xz/(t+.04)*2.;
      float n=.53*noise(uv)+.25*noise(uv*2.1)+.14*noise(uv*4.2)+.08*noise(uv*8.5);
      sky=mix(sky,vec3(.99,.97,.91),smoothstep(.55-cloud*.23,.8,n)*smoothstep(.03,.21,t));
      sky+=vec3(1.,.78,.46)*(pow(l,17.)*.33+pow(l,800.)*2.)*(1.-cloud);
      float a=atan(v.z,v.x);
      ${panorama ? `
        float azimuth=(a-atan(sunward.z,sunward.x))*.159154943+.604;
        vec2 uvCloud=vec2(azimuth,asin(clamp(t,0.,1.))*.636619772);
        vec3 photo=texture2D(panorama,uvCloud).rgb;
        float heightBlend=smoothstep(.012,.255,t);
        sky=mix(sky,mix(horizon,photo*1.19,heightBlend),1.-.94*cloud);
      ` : ''}
      float h=.036+.035*sin(6.*a)+.021*cos(13.*a)+.007*sin(37.*a)+.004*sin(61.*a)+.045;
      sky=mix(sky,mix(vec3(.19,.30,.26),horizon,.59+cloud*.2),1.-smoothstep(h-.003,h,v.y));
      sky=mix(sky,mix(vec3(.13,.235,.17),horizon,.35+cloud*.25),1.-smoothstep(h*.5-.03,h*.5-.028,v.y));
      gl_FragColor=vec4(sky,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
    }),
  );
  sky.renderOrder = -2;
  sky.frustumCulled = false;
  root.add(sky);
  return (camera, options) => {
    const cloud = options.weather === 'cloud' ? 0.86 : options.weather === 'mist' ? 0.68 : 0;
    fog.density =
      options.weather === 'mist' ? 0.012 : options.weather === 'cloud' ? 0.0038 : 0.00172;
    if (options.wide) fog.density *= 0.31;
    sky.position.copy(camera.position);
    uniforms.cloud.value = cloud;
    uniforms.sunward.value.subVectors(sun.position, sun.target.position).normalize();
    uniforms.zenith.value.set(0x508cc2).lerp(color(0x959da9), cloud);
    fog.color
      .set(options.hour > 17 || options.hour < 8 ? 0xffd7a5 : 0xdce6ea)
      .lerp(color(0xbac3c4), cloud);
  };
}

export async function makeWorld(def, scene, sun, cpu = false, textures, streaming) {
  const layout = landscape(def);
  const trees = def.id === 'grove' && !cpu ? await residentStand(layout,streaming?.signal) : await forest(layout, textures, streaming);
  const meadow = def.id === 'grove';
  if(meadow) layout.managedCover=true;
  const field = meadow ? createUnderstory(layout,{cpu}) : createGroundCover({ sample: layout.sample, cpu }),
    root = new T.Group();
  let volume,water,panorama,woodland;
  const dispose = () => {
    volume?.dispose();
    panorama?.dispose();
    water?.dispose();
    root.removeFromParent();
    field.dispose();
    trees.dispose();
    root.traverse(o => {
      if (!o.isMesh) return;
      if (o.isInstancedMesh) o.dispose();
      o.geometry.dispose();
      for (const tex of new Set([o.material.map,o.material.normalMap,o.material.roughnessMap]))
        tex?.dispose();
      o.material.dispose();
    });
  };
  if (def.study) {
    try {
      const { buildFarm } = await import('./assets/scenes/farm.js');
      await buildFarm(root, def, cpu, streaming?.signal);
    } catch (error) {
      dispose();
      throw error;
    }
  } else if (def.street) {
    try {
      const [{ streetSurface }, { frontages }] = await Promise.all([
        import('./assets/scenes/street-surface.js'), import('./assets/scenes/frontages.js')
      ]);
      await streetSurface(root, layout, cpu, streaming?.signal);
      streaming?.signal?.throwIfAborted();
      frontages(root, layout, cpu);
      if (!cpu) volume = (await import('./assets/scenes/street-light.js')).streetLight(root,layout.halfRoad);
      if (!cpu && def.id === 'bend') water = (await import('./assets/scenes/stream.js')).streamReflection(root,layout.edge(0)-1.99);
      if (!cpu) {
        panorama = await daylightSky();
        streaming?.signal?.throwIfAborted();
      }
    } catch (e) {
      dispose();
      throw e;
    }
  } else {
    if(meadow){
      if(!cpu) panorama=await daylightSky();
      root.add(createEarth(layout,{cpu}), plantMargins(layout));
      woodland = shelterbelt(root,layout,cpu);
    } else {
      surface(root, layout, cpu);
      if(def.id==='forest'||def.id==='river') root.add(plantMargins(layout));
      if(!cpu && def.id==='river') water=(await import('./assets/scenes/stream.js')).streamReflection(root,.015);
      if(!cpu && (def.id==='river'||def.id==='forest')) panorama=await daylightSky();
    }
    landmarks(root, layout);
  }
  const sky = atmosphere(root, scene, sun, panorama);
  root.add(trees.root, field.root);
  return {
    layout,
    water,
    volume,
    root,
    trees,
    field,
    update(camera, time, state, freezeGrass = false) {
      woodland?.(camera);
      sky(camera, state);
      if(meadow) scene.fog.density *= 3.1;
      if (def.street) scene.fog.density = state.weather === 'mist' ? .023 : .006;
      if(meadow) field.update(time,state.wind,state.grass);
      else field.update(camera, time, state.wind, state.grass, freezeGrass);
      return trees.update(camera, time, state);
    },
    dispose,
  };
}
