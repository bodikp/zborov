import * as T from 'three';
import { Strips, point, tint } from '../ground/geometry.js';
import { random } from '../vegetation/geometry.js';
import { beds } from './plots.js';

import {construction} from '../architecture/batch.js';
import {frame} from '../architecture/components.js';
import {gardenShrub} from '../vegetation/garden.js';

// Each reserved interval is measured along the fence or field margin.
// The same forms fit a gate, the back of a bed and a longer country hedge.
export function plantMargins(layout){
  const group = new T.Group(), batch = construction();
  const plant = (form,x,z,width,height,depth,along=false) => {
    const t = frame(batch,(u,v,w)=>{
      const a=x+(along?w:u), b=z+(along?-u:w);
      return [a,layout.elevation(a,b)+v,b];
    });
    (group.userData.shrubs??=[]).push(form);
    gardenShrub(t,[layout.definition.id,x,z].join('/'),form,{width,height,depth});
  };
  if(layout.definition.id==='garden'){
    plant('hedge',-4.5,-8,6.9,1.35,1);
    plant('loose',4.7,-8,6.7,1.65,1.35);
    plant('screen',8,-4.7,3.5,2.4,1.2,true);
    plant('spread',7.25,-2,2.5,1.04,1.57,true);
    plant('round',5.48,.52,1.71,1.13,1.39);
    plant('bank',3.72,1.12,4.08,.59,.9);
    plant('loose',-8.11,-2,6.8,1.83,1.42,true);
    plant('bank',-6.53,2.3,3,.67,.95,true);
    plant('bank',-1.1,7.98,2.66,.48,.89,true);
    plant('round',-2.43,7.18,1.85,1.08,1.47);
    plant('bank',2.76,7.38,3.07,.39,.81);
  } else if(layout.definition.id==='orchard'){
    for(const side of [-1,1])for(let i=0;i<5;i++)
      plant('loose',side*37,-29+i*13,9,1.5+.4*Math.sin(i),2.15,true);
    plant('loose',-11,29,5,1.76,2.1);
    plant('loose',12,22,6,1.43,2.1);
  } else if(['forest','river'].includes(layout.definition.id)){
    const bank=layout.definition.id==='river', rng=random(3510);
    for(const side of [-1,1]){
      for(let z=-70;z<85;z+=rng(2,6)){
        const width=rng(1.2,3.6);
        const x=layout.route(z)+side*((bank?7.8:3.1)+rng(.2,3.4));
        if(layout.entries.some(t=>Math.hypot(t.x-x,t.z-z)<1.45))continue;
        const form=rng()<.45?'bank':rng()<.63?'loose':'round';
        plant(form,x,z,width,rng(.38,1.52),rng(.7,1.5),true);
      }
    }
  } else {
    for(const [z,width,h] of [[19,9,1.56],[12,5.1,1.27],[2,10,1.47],[-9,12,1.96],[-19,7.5,1.72]])
      plant('loose',-2.72,z,width,h,1.1,true);
    plant('bank',-1.85,17,4.8,.56,.71,true);
    plant('bank',-1.86,3,6.2,.74,.66,true);
  }
  return batch.finish(group,undefined,{label:'Planted margins'});
}

const tau = Math.PI * 2;
export function plotEdges(layout, cpu) {
  const small = layout.definition.id === 'garden';
  const at = (x, z) => point(x, layout.elevation(x, z), z);
  const group = new T.Group();
  group.add(plantMargins(layout));
  const rng = random(41151);
  const surface = new T.MeshStandardMaterial({
    side: T.DoubleSide,
    vertexColors: true,
    roughness: 0.85,
  });
  const add = (name, g) => {
    const m = new T.Mesh(g.geometry(), surface);
    m.name = name;
    m.castShadow = m.receiveShadow = true;
    group.add(m);
  };

  // Brambles colonise a damp hollow and the fence corners. Vary the length,
  // arch and azimuth of each cane, then attach paired leaflets to that curve.
  const patches = small
    ? [
        [-7.7, -6.6, 1.7, 11],
        [-6.6, -7.6, 1.2, 6],
        [7.7, 1.8, 0.71, 7],
        [-8.2, 2.5, 0.85, 5],
        [5.4, -7.9, 1, 6],
      ]
    : [
        [-15.5, -4.6, 1.43, 11],
        [-13.4, -5.5, 0.92, 8],
        [-5.2, 20.2, 0.75, 4],
        [-8.81, 25.25, 1.05, 6],
        [9.2, -31.5, 1.2, 14],
        [15.6, 30.15, 1.65, 12],
        [-34.6, 17.3, 1.83, 21],
        [-34.1, 14.1, 1.22, 11],
        [34.9, -6.1, 1.52, 16],
        [34.8, -1.2, 1.13, 12],
        [-29.6, -32.4, 2.2, 21],
        [6.8, 14.3, 0.8, 7],
      ];
  const hedge = new Strips();
  for (const [cx, cz, r, n] of patches) {
    const tone = tint(0x365428).lerp(tint(0x77892a), rng(0.1, 0.73));
    for (let i = 0; i < n; i++) {
      const p = at(cx + rng(-1.2, 1.2) * r, cz + rng(-0.73, 0.73) * r);
      for (let j = 0; j < (cpu ? 3 : 8); j++) {
        const heading = rng(0, tau),
          h = r * rng(0.44, 1.14),
          reach = r * rng(0.14, 0.97);
        const stem = (t) =>
          p
            .clone()
            .add(
              point(
                reach * Math.cos(heading) * t,
                h * (1.34 * t - 0.58 * t * t * t) - 0.014,
                reach * Math.sin(heading) * t,
              ),
            );
        let prev = stem(0);
        const steps = cpu ? 4 : 9;
        for (let k = 1; k <= steps; k++) {
          const t = k / steps,
            q = stem(t);
          hedge.stem(prev, q, 0.008 * (1.3 - t), tint(0x6e5332), p.y);
          prev = q;
          for (let f = 0; f < (cpu ? 2 : 5); f++) {
            const a = heading + f * 2.39 + k * 2.94,
              d = (cpu ? 0.28 : 0.148) * rng(0.55, 1.36);
            const tip = q.clone().add(point(Math.cos(a) * d, rng(-0.52, 0.8) * d, Math.sin(a) * d));
            hedge.leaf(
              q,
              tip,
              d * 0.32,
              tint(tone, rng(0.62, 1.3) * (0.62 + 0.46 * t)),
              p.y,
              rng(-0.78, 0.78),
            );
          }
        }
      }
    }
  }
  add('Bramble patches', hedge);
  if (!small) return group;

  const boards = [],
    greens = new Strips();
  const plank = (p, angle, w, h, l, c, tilt = 0) =>
    boards.push([
      new T.Matrix4().compose(
        p,
        new T.Quaternion().setFromEuler(new T.Euler(0, angle, tilt, 'YXZ')),
        point(w, h, l),
      ),
      tint(c, rng(0.73, 1.18)),
    ]);
  // The vegetable beds follow the sunny side of the enclosure. The western
  // border has been harvested, with a few cabbages left in the far corner.
  for (const [i, b] of beds.entries()) {
    const centre = at(b.x, b.z);
    const local = (x, y, z) =>
      centre
        .clone()
        .add(
          point(
            x * Math.cos(b.turn) + z * Math.sin(b.turn),
            y,
            z * Math.cos(b.turn) - x * Math.sin(b.turn),
          ),
        );
    plank(local(0, 0.028, 0), b.turn, b.w, 0.216, b.l, 0x533b25);
    if (!cpu)
      for (let s = 0; s < 540; s++) {
        const x = rng(0.04 - b.w / 2, b.w / 2 - 0.04),
          z = rng(0.04 - b.l / 2, b.l / 2 - 0.04);
        const h = rng(0.006, 0.033);
        plank(
          local(x, 0.134, z),
          b.turn + rng(-1, 1),
          rng(0.011, 0.066),
          h,
          rng(0.01, 0.053),
          rng() < 0.09 ? 0x98703b : 0x443021,
          rng(-0.35, 0.35),
        );
      }
    for (const side of [-1, 1]) {
      plank(local((side * b.w) / 2, 0.046, 0), b.turn, 0.05, 0.246, b.l + 0.075, 0x87714e);
      plank(local(0, 0.046, (side * b.l) / 2), b.turn, b.w, 0.233, 0.045, 0x937856);
    }
    for (let row = 0; row < (i === 2 ? 2 : 3); row++)
      for (let k = 0; k < 9; k++) {
        if (i === 2 && k > 3 && rng() < 0.88) continue;
        const x = (row - (i === 2 ? 0.5 : 1)) * 0.35 + rng(-0.06, 0.06);
        const z = (k - 4) * b.l * 0.104 + rng(-0.052, 0.052);
        const base = local(x, 0.129, z);
        const size = rng(0.13, 0.245) * (i === 1 ? 0.73 : 1);
        const green = tint(i === 1 ? 0x567b21 : 0x658251).lerp(tint(0xabc666), rng(0, 0.44));
        for (let l = 0; l < 16; l++) {
          const a = l * 2.4 + rng(-0.19, 0.19);
          const r = size * (1 - l * 0.056);
          const tip = base
            .clone()
            .add(point(r * Math.sin(a), size * (0.38 + 0.045 * l), r * Math.cos(a)));
          greens.leaf(
            base,
            tip,
            size * rng(0.21, 0.47),
            tint(green, rng(0.53, 1.16)),
            base.y,
            rng(-0.58, 0.58),
          );
        }
        if (i === 1 && row === 1) {
          const top = base.clone().add(point(rng(-0.09, 0.08), rng(1.08, 1.48), 0));
          greens.stem(base, top, 0.021, tint(0x927c5a), base.y, 0.76);
          for (let l = 1; l <= 22; l++) {
            const a = l * 2.34,
              v = base.clone().lerp(top, l / 25);
            const tip = v
              .clone()
              .add(point(0.18 * Math.cos(a), rng(-0.07, 0.11), 0.155 * Math.sin(a)));
            greens.leaf(v, tip, 0.076, tint(green, rng(0.43, 0.91)), base.y, a * 0.22);
          }
        }
      }
  }
  add('Kitchen garden', greens);
  for (const [cx, cz, angle] of [
    [-9, 0, Math.PI / 2],
    [9, 0, Math.PI / 2],
    [0, -9, 0],
  ]) {
    const site = (t) => at(cx + Math.cos(angle) * t, cz - Math.sin(angle) * t);
    for (let i = 0; i < 104; i++) {
      const t = ((i + 0.5) * 18) / 104 - 9;
      if (!angle && Math.abs(t - layout.route(-9)) < 0.67) continue;
      const h = rng(0.86, 1.08) + 0.044 * Math.sin(t * 4.5);
      plank(
        site(t).add(point(0, h / 2, 0)),
        angle,
        rng(0.102, 0.149),
        h,
        0.045,
        0x907358,
        rng(-0.047, 0.047),
      );
    }
    for (let j = -4; j <= 4; j++) {
      if (j === 0 && !angle) continue;
      const p = site(j * 2);
      plank(p.clone().add(point(0, 0.515, 0)), angle, 0.125, 1.17, 0.128, 0x735c45);
      for (const y of [0.29, 0.73])
        plank(
          p.clone().add(point(-Math.sin(angle) * 0.045, y, -Math.cos(angle) * 0.045)),
          angle,
          2,
          0.077,
          0.058,
          0x735d45,
        );
    }
  }
  const wood = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshStandardMaterial({ roughness: 0.97 }),
    boards.length,
  );
  boards.forEach(([m, c], i) => {
    wood.setMatrixAt(i, m);
    wood.setColorAt(i, c);
  });
  wood.name = 'Paling fence and raised beds';
  wood.castShadow = wood.receiveShadow = true;
  group.add(wood);
  return group;
}
