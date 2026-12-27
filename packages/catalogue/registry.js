// The same resolver runs in the authoring tools and in the browser.
// It knows nothing about camera settings, renderer services or file paths.
const idPattern = /^[a-z][a-z0-9-]*(?:\.[a-z0-9][a-z0-9-]*)+$/;
const types = ['number','integer','boolean','enum','asset','string'];
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
function requireThat(valid, message) {
  if (!valid) throw new Error(message);
}

export function createRegistry(records, uses = []) {
  const models = new Map(), aliases = new Map(), reverse = new Map();
  for (const model of records) {
    const {id, parameters, presets = {}} = model;
    requireThat(idPattern.test(id) && !models.has(id), 'Invalid or duplicate asset '+id);
    requireThat(object(parameters) && object(presets), 'Invalid controls on '+id);
    models.set(id, model);
    for (const alias of model.aliases ?? []) {
      requireThat(alias && !aliases.has(alias), 'Duplicate alias '+alias);
      aliases.set(alias, id);
    }
  }
  for (const key of aliases.keys()) requireThat(!models.has(key), 'Shadowed ID '+key);
  function get(id) {
    const model = models.get(aliases.get(id) ?? id);
    requireThat(model, 'Unknown asset '+id);
    return model;
  }
  function validate(id, name, value) {
    const d = get(id).parameters[name], where = id+'.'+name;
    requireThat(Object.hasOwn(get(id).parameters,name), 'Unknown parameter '+where);
    const {type, choices, min, max, step} = d;
    if (choices) requireThat(choices.includes(value), 'Invalid choice for '+where);
    if (type==='integer' || type==='number') {
      const tick = (value - (min ?? 0)) / step;
      requireThat(Number.isFinite(value) && (type!=='integer' || Number.isInteger(value)) &&
        (min==null || value>=min) && (max==null || value<=max) &&
        (step==null || Math.abs(tick-Math.round(tick))<1e-6), 'Out of range '+where);
    } else if (type==='asset') {
      requireThat(models.has(value) && (!d.accept || value.startsWith(d.accept+'.')), 'Incompatible asset '+where);
    } else if (type!=='enum') requireThat(typeof value===type, 'Wrong type '+where);
  }
  function resolve({asset, preset, parameters = {}}) {
    const {id,parameters:defs,presets = {}} = get(asset);
    requireThat(object(parameters), 'Invalid overrides on '+id);
    requireThat(preset===undefined || Object.hasOwn(presets,preset), 'Unknown preset '+id+'/'+preset);
    const values = {};
    for (const [name,d] of Object.entries(defs)) if (Object.hasOwn(d,'default')) values[name]=d.default;
    const selected = preset===undefined ? {} : presets[preset];
    for (const [name,v] of Object.entries({...selected,...parameters})) {
      validate(id,name,v);
      values[name]=v;
    }
    for (const [name,d] of Object.entries(defs))
      requireThat(!d.required || Object.hasOwn(values,name), 'Missing '+id+'.'+name);
    return {asset:id, ...(preset===undefined ? {} : {preset}), parameters:values};
  }
  const links = new Map();
  function index(link) {
    const {asset,parent} = link;
    requireThat(models.has(asset), 'Unknown dependency '+asset+' on '+parent);
    if (!reverse.has(asset)) reverse.set(asset,[]);
    reverse.get(asset).push(link);
    if (!links.has(parent)) links.set(parent,[]);
    links.get(parent).push(link);
  }
  for (const {id,parameters,presets = {},children = []} of models.values()) {
    for (const [name,d] of Object.entries(parameters)) {
      requireThat(object(d) && types.includes(d.type), 'Invalid parameter '+id+'.'+name);
      if (d.type==='enum' || d.choices) requireThat(Array.isArray(d.choices) && d.choices.length, 'Missing choices '+id+'.'+name);
      if (d.type==='asset') {
        requireThat(d.accept || d.choices, 'Unrestricted reference '+id+'.'+name);
        for (const choice of d.choices ?? []) validate(id,name,choice);
        if (d.default) index({parent:id,asset:d.default,slot:name,role:'default'});
      }
      if (Object.hasOwn(d,'default')) validate(id,name,d.default);
    }
    for (const [preset,values] of Object.entries(presets)) {
      requireThat(object(values), 'Invalid preset '+preset);
      resolve({asset:id,preset});
    }
    const local = new Map();
    for (const child of children) {
      requireThat(child.id && !local.has(child.id), 'Duplicate child '+id+'/'+child.id);
      resolve(child);
      local.set(child.id,child);
      index({...child,parent:id,role:'child'});
    }
    for (const child of children) {
      const path = new Set([child.id]);
      for (let on=child.on;on;on=local.get(on).on) {
        requireThat(local.has(on) && !path.has(on), 'Missing or cyclic support '+id+'/'+on);
        path.add(on);
      }
    }
  }
  for (const use of uses) index(use);
  const visited=new Set(), stack=new Set();
  function visit(id) {
    if (visited.has(id)) return;
    requireThat(!stack.has(id), 'Cyclic composition at '+id);
    stack.add(id);
    for (const {asset} of links.get(id) ?? []) visit(asset);
    stack.delete(id);
    visited.add(id);
  }
  for (const id of models.keys()) visit(id);
  return {
    get, resolve,
    list: (prefix='') => [...models.values()].filter(m=>!prefix || m.id===prefix || m.id.startsWith(prefix+'.')),
    parameters: id=>get(id).parameters,
    presets: id=>get(id).presets ?? {},
    dependencies: id=>links.get(get(id).id) ?? [],
    usedBy: id=>reverse.get(get(id).id) ?? []
  };
}
