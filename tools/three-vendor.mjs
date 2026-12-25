// r188 ships source modules. Preserve a single ESM identity for import maps,
// editor tools and workers instead of bundling a copy into every add-on.
import {build} from 'esbuild'
await build({entryPoints:['node_modules/three/build/three.module.js'],format:'esm',
  outfile:'dist/vendor/three.module.min.js',bundle:true,minify:true,target:'es2021',legalComments:'inline'})
