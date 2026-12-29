import test from 'node:test';
import assert from 'node:assert/strict';
import {createCanvas} from '@napi-rs/canvas';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const compare=fileURLToPath(new URL('../tools/compare-vehicle-errors.mjs',import.meta.url));

test('lighting comparisons require identical coverage and improved colour',t=>{
  function report(missing,mae){
    const dir=mkdtempSync(join(tmpdir(),'lighting-'));
    t.after(()=>rmSync(dir,{recursive:true,force:true}));
    const save=(suffix,data)=>writeFileSync(join(dir,'trial-'+suffix),data);
    save('pixels.json',JSON.stringify({width:3,height:1,hit:2,missing:1,excess:0,mae}));
    const canvas=createCanvas(3,1),ctx=canvas.getContext('2d');
    ctx.fillStyle='rgb(47,64,72)';
    ctx.fillRect(0,0,3,1);
    ctx.fillStyle='rgb(0,225,255)';
    ctx.fillRect(missing,0,1,1);
    save('outline.png',canvas.toBuffer('image/png'));
    ctx.fillStyle='rgb('+[mae,mae,mae].join(',')+')';
    ctx.fillRect(0,0,3,1);
    ctx.clearRect(missing,0,1,1);
    save('rgb.png',canvas.toBuffer('image/png'));
    return dir;
  }
  const before=report(0,40),better=report(0,30),shifted=report(1,30);
  const run=(a,b,...flags)=>spawnSync(process.execPath,[compare,a,b,...flags,'trial'],{encoding:'utf8'});
  assert.equal(run(before,better).status,1);
  assert.equal(run(before,better,'--fixed-outline').status,0);
  assert.equal(run(better,before,'--fixed-outline').status,1);
  const changed=run(before,shifted,'--fixed-outline');
  assert.equal(changed.status,1);
  assert.match(changed.stderr,/Mesh outline changed/);
});
