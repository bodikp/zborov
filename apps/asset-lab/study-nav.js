// Keep the experiment's own toolbar and bilingual switch below the workspace.
import './study.js';
import {icon,visitorURL} from './ui.js';
const header=document.querySelector('header.studyNav');
const from=new URLSearchParams(location.search).get('from');
if(document.querySelector('.photoBar')&&['map','scenes'].includes(from))header.dataset.section=from;
if(from==='production')header.dataset.section='scenes';
const toggle=document.getElementById('lang');
const links=document.createElement('div');
links.setAttribute('role','navigation');
links.setAttribute('aria-label','Workspace');
for(const [id,label,sk,url,symbol] of [
  ['assets','Assets','Objekty','./','cube'],['scenes','Scenes','Scény','./#scenes','land'],
  ['places','Places','Miesta','./places.html','list'],
  ['map','Map','Mapa','./world/','map'],['photos','Photos','Fotografie','./photos.html','photo'],
  ['benchmarks','Benchmarks','Testy','./#benchmarks','pulse']]){
  const link=document.createElement('a');
  link.href=url;
  if (id==='map') link.title='Zborov';
  if (id==='photos' && header.dataset.section==='photos') link.href=location.pathname+location.search;
  if(id===header.dataset.section)link.setAttribute('aria-current','page');
  link.innerHTML=icon(symbol);
  const text=document.createElement('span');
  text.dataset.sk=sk;text.textContent=label;
  link.append(text);links.append(link);
}
header.append(links);
const visitor=document.createElement('a');
visitor.href=visitorURL;
visitor.className='visit';visitor.textContent='Open Zborov';visitor.dataset.sk='Otvoriť Zborov';
header.append(visitor);
if(toggle)header.append(toggle);

if(window!==window.parent && new URLSearchParams(location.search).get('embedded')==='asset'){
  document.documentElement.classList.add('embeddedStudy');
}
