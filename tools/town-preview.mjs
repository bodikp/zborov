// Bundle an independent offline review page per layout. No visitor registration.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {build} from 'esbuild';

const [out,only]=process.argv.slice(2);
const js=(await build({entryPoints:['packages/generator/preview.js'],bundle:true,write:false,minify:true})).outputFiles[0].text;
for(const file of readdirSync(out).filter(f=>f.endsWith('.json.gz')&&(!only||f===only+'.json.gz'))){
  const plan=readFileSync(join(out,file)).toString('base64');
  writeFileSync(join(out,file.replace('.json.gz','.html')),`<!doctype html>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Survey reconstruction</title>
<style>body{margin:0;background:#dfe6e4;color:#293c38;font:15px system-ui}canvas{display:block;touch-action:none}
aside{position:absolute;left:12px;top:12px;padding:12px;background:#fffefaee;border-radius:12px;box-shadow:0 2px 12px #0022}
button{background:#25483e;color:white;padding:9px 11px;border:none;border-radius:6px;margin:8px 2px 0 0}
small{display:block;font-size:11px;margin-top:5px}footer{position:absolute;bottom:0;right:0;font-size:10px;background:#fff9;padding:4px}</style>
<aside><b id="caption">Building survey…</b><div id="controls"></div><small>Drag to look · WASD to move · scroll to fly</small></aside>
<footer>© OpenStreetMap contributors · ODbL · DMR 5.0 / DMP 1.0 © ÚGKK SR, CC BY 4.0</footer>
<script id="plan" type="application/octet-stream">${plan}</script><script>${js.replaceAll('</script','<\\/script')}</script>`);
}
