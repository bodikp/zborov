import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cast,readCast,castPath} from '../assets/life/cast.js';

test('each body has independent look controls and round-trips each valid URL',()=>{
  const [people,animals]=cast;
  assert.deepEqual(people.entries.map(o=>o.id),['man','woman','child']);
  assert.deepEqual(animals.entries.map(o=>o.id),['dog','cow','horse']);
  for(const entry of [...people.entries,...animals.entries]){
    const choices=Object.entries(entry.parameters);
    assert.deepEqual(choices.map(([key])=>key),entry.person?['face','hair','shade','outfit','action']:['action']);
    assert.equal(castPath(entry,readCast(entry)),'');
    assert.deepEqual(readCast(entry,['__proto__','toString','bad','missing','wrong']),readCast(entry));
    const combinations=choices.reduce((all,[key,labels])=>all.flatMap(row=>
      Object.keys(labels).map(value=>({...row,[key]:value}))),[{}]);
    assert(combinations.length>=(entry.person?500:3));
    for(const options of combinations){
      const url=castPath(entry,options);
      assert.deepEqual(readCast(entry,url.split('/').slice(1)),options);
    }
  }
});

test('asset manifests, credits and review links agree with the Lab registry',()=>{
  for(const family of cast)for(const entry of family.entries) {
    const {id}=entry,category=family.id;
    const dir='assets/'+(category==='people'?'person':'animal')+'/'+id+'/';
    const manifest=JSON.parse(readFileSync(dir+'asset.json'));
    assert.equal(manifest.entry.key,id);
    for(const [key,choices] of Object.entries(entry.parameters)){
      assert.deepEqual(manifest.parameters[key].choices,Object.keys(choices));
      assert.equal(manifest.parameters[key].default,readCast(entry)[key]);
    }
    assert(readFileSync(dir+'review.md','utf8').includes('Motion realism'));
  }
});
