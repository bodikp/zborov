// One serializable generator and three editable starting points per catalogue entry.
import * as T from 'three';
import * as regional from './regional.js';
import * as stebnik from './stebnik.js';
import * as homes from './homes.js';
import * as furniture from './furniture.js';
import * as objects from './objects.js';
import { kit } from './kit.js';
import { evidence } from './evidence.js';

const modules = [homes, regional, stebnik, furniture, objects];
const owners = new Map(modules.flatMap(m => Object.keys(m.specs).map(id => [id, m])));
export const studies = evidence.map(e => ({...e, params: owners.get(e.id).specs[e.id]}));
export const study = id => {
  const asset = studies.find(e => e.id === id);
  if (!asset) throw new RangeError('Unknown asset ' + id);
  return asset;
};

export function defaults(id, variant = 0, seed = 107) {
  const params = study(id).params;
  return validate(id, {variant, seed,
    ...Object.fromEntries(Object.entries(params).map(([k,d]) => [k,d[6+variant]]))});
}
export function validate(id, p) {
  const {params} = study(id);
  if (!p || !Number.isInteger(p.variant) || p.variant < 0 || p.variant > 2)
    throw new RangeError('Choose variant A, B or C');
  if (!Number.isInteger(p.seed) || p.seed < 0 || p.seed > 4294967295)
    throw new RangeError('Seed must be an integer from 0 to 4294967295');
  for (const k of Object.keys(p)) {
    if (!['variant','seed'].includes(k) && !Object.hasOwn(params,k))
      throw new RangeError('Unknown parameter ' + k + ' for ' + id);
  }
  for (const [key,[name,,unit,lo,hi,step]] of Object.entries(params)) {
    const x = p[key], n = (x-lo)/step;
    if (!Number.isFinite(x) || x < lo-1e-8 || x > hi+1e-8 || Math.abs(n-Math.round(n)) > 1e-7)
      throw new RangeError(`${id} · ${name} must be ${lo}–${hi} ${unit} in steps of ${step}${unit}, received ${x}`);
  }
  return {...p};
}
export function createAsset(id, p = defaults(id)) {
  const config = validate(id, p);
  const k = kit(config.seed);
  k.root.name = 'zborov-' + id;
  Object.assign(k.root.userData, {asset: id, version: 1, config, status: 'study'});
  owners.get(id).build(id, config, k);
  k.root.updateMatrixWorld(true);
  return k.root;
}

// Keep the prototype's three editable instances independent. H3 always uses
// the two port-equipped forms, even when another preset is open in isolation.
export function assembly(id, config, resolve, populated = false) {
  const root = createAsset(id, config), house = root.userData.house;
  const items = [], blockers = [];
  if (populated && house) {
    for (const [part,[x,z,yaw]] of Object.entries(house.placements)) {
      const item = createAsset(part, resolve(part,house.heat ? 2 : undefined));
      item.position.set(x,house.floor,z);
      item.rotation.y = yaw;
      root.add(item);
      items.push(item);
      const b = new T.Box3().setFromObject(item,true).expandByScalar(.22);
      blockers.push([b.min.x,b.min.z,b.max.x,b.max.z]);
    }
    // Tableware uses the finished surface as its support, even after edits.
    // Each piece remains a separate picking target and catalogue recipe.
    const table=items.find(o=>o.userData.asset==='01');
    if(table){
      const p=table.userData.config;
      const top=new T.Box3().setFromObject(table,true).max.y;
      for(const [part,u,v,yaw] of [['15',-.24,-.09,.22],['16',.23,.09,-.47]]){
        const piece=createAsset(part,resolve(part));
        // The standalone painted form has a hanging wire. Lay it on
        // its foot for table service, keeping its rim decoration editable.
        if(part==='15' && piece.userData.config.variant===1){
          const dish=piece.getObjectByName('plate');
          dish.position.set(0,0,0);
          dish.rotation.set(0,0,0);
          for(const wire of dish.children.slice())if(wire.name.startsWith('wire mount')) {
            dish.remove(wire);wire.geometry.dispose();
          }
        }
        piece.rotation.y=yaw;
        const bottom=new T.Box3().setFromObject(piece,true).min.y;
        piece.position.set(table.position.x+u*p.length,top-bottom+.0002,table.position.z+v*p.depth);
        piece.userData.support='01';
        root.add(piece);
        piece.updateMatrixWorld(true);
        items.push(piece);
      }
    }
  }
  return {root, house, items, blockers};
}

export function walkLayout({house, blockers}) {
  const inRect = (x,z) => ([x0,z0,x1,z1]) => x>=x0 && x<=x1 && z>=z0 && z<=z1;
  const clear = (x,z) => house.walk.some(inRect(x,z)) && !blockers.some(inRect(x,z));
  // Advance in short steps to keep a fast walk from crossing walls or corners.
  function step(pos,delta,distance) {
    const n = Math.max(1,Math.ceil(distance/.028));
    for (let i=0;i<n;i++) {
      const x=pos.x+delta.x*distance/n, z=pos.z+delta.z*distance/n;
      if (clear(x,pos.z)) pos.x=x;
      if (clear(pos.x,z)) pos.z=z;
    }
    pos.y=house.floor+1.57;
  }
  return {clear, step};
}
export function disposeAsset(root) {
  root.removeFromParent();
  root.traverse(o=>o.geometry?.dispose());
}
