// Shared URL and identity checks for every image inventory.
const required = ['id', 'title', 'source', 'sourceUrl'];
const optional = ['imageUrl', 'thumbnailUrl', 'credit', 'date', 'license', 'notes', 'cropOf'];
const fields = new Set([...required, ...optional, 'tags', 'aliases', 'location', 'references']);
const hasText = s => typeof s === 'string' && s.trim().length > 0;
const idPattern = /^[A-Za-z0-9_-]+$/;

export function validateImages(rows) {
  const ids = new Map(), images = new Map();
  for (const row of rows) {
    const fail = reason => { throw Error((row.id || 'Photo') + ': ' + reason); };
    for (const field of Object.keys(row)) if (!fields.has(field)) fail('unknown field ' + field);
    for (const key of required) if (!hasText(row[key])) fail('missing ' + key);
    for (const key of optional) if (key in row && !hasText(row[key])) fail('invalid ' + key);
    for (const key of ['aliases', 'tags']) {
      if (!(key in row)) continue;
      const list = row[key];
      if (!Array.isArray(list) || !list.every(hasText) || new Set(list).size !== list.length) fail('invalid ' + key);
    }
    for (const id of [row.id, ...row.aliases || []]) {
      if (!idPattern.test(id) || ids.has(id)) fail('invalid or duplicated ID ' + id);
      ids.set(id, row);
    }
    const checkUrl = raw => {
      let url;
      try { url = new URL(raw); } catch { fail('invalid URL'); }
      if (url.protocol !== 'https:' || url.username || url.password) fail('expected a public HTTPS link');
    };
    for (const key of ['sourceUrl','imageUrl','thumbnailUrl']) if (key in row) checkUrl(row[key]);
    if ('references' in row) {
      if (!Array.isArray(row.references)) fail('invalid references');
      for (const ref of row.references) {
        if (!hasText(ref.label)) fail('missing reference label');
        checkUrl(ref.url);
      }
    }
    if (row.imageUrl) {
      if (images.has(row.imageUrl)) fail('same image as ' + images.get(row.imageUrl));
      images.set(row.imageUrl,row.id);
    }
    if (row.source === 'Google Street View' && (row.imageUrl || row.thumbnailUrl || row.license))
      fail('Street View is viewer-only');
    if ('location' in row) {
      const {lat,lon,heading,kind} = row.location;
      if (!Number.isFinite(lat) || Math.abs(lat)>90 || !Number.isFinite(lon) || Math.abs(lon)>180)
        fail('invalid coordinates');
      if (heading !== undefined && !(Number.isFinite(heading) && heading>=0 && heading<360))
        fail('invalid heading');
      if (!['geotag','camera','requested viewpoint'].includes(kind)) fail('unknown location kind');
    }
  }
  for (const row of rows) {
    const seen = new Set([row]);
    let cursor = row;
    while (cursor.cropOf) {
      cursor = ids.get(cursor.cropOf);
      if (!cursor || seen.has(cursor)) throw Error(row.id + ': missing or circular crop parent');
      seen.add(cursor);
    }
  }
  return ids;
}
