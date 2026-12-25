// Page controllers own their cameras and controls. This bar only lists actions
// that the current study can actually perform, including its specialist tools.
import {matches} from './locations.js';
import {studyIndex,studyURL} from './studies.js';
import {sections} from './study-menu.js';

const labels={
  model:['3D','3D'],photos:['Photo Lab','Foto Lab'],render:['Rendering','Vykreslenie'],
  evidence:['Evidence','Pramene'],tests:['Related tests','Testy'],
};
const node=(tag,text,container)=>{
  const el=document.createElement(tag);
  if(text)el.textContent=text;
  container?.append(el);
  return el;
};
const style=node('link');
style.rel='stylesheet';style.href=studyURL('study.css');
document.head.append(style);
const bar=node('div');
bar.id='studyBar';bar.setAttribute('role','navigation');bar.setAttribute('aria-label','Study');
const dialog=node('dialog',null,document.body);
dialog.id='studyDialog';dialog.setAttribute('aria-labelledby','studyHeading');
dialog.onclick=e=>{
  if(e.target===dialog){
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
  }
};
// Prevent viewer shortcuts (notably WASD) from moving the view under the dialog.
dialog.onkeydown=e=>e.stopPropagation();
let current,index,active,deferred;
dialog.onclose=()=>{
  active?.setAttribute('aria-expanded','false');
  if(deferred){deferred=false;render()}
};

function open(key){
  const sk=current.sk;
  const rows=sections(current,index)[key];
  dialog.replaceChildren();
  const top=node('div',null,dialog);
  top.className='studyTop';
  const title=node('div',null,top);
  node('small',current.title,title);
  node('h2',labels[key][+!!sk],title).id='studyHeading';
  const close=node('button','×',top);
  close.setAttribute('aria-label',sk?'Zatvoriť':'Close');
  close.onclick=()=>dialog.close();
  const tools=node('div',null,dialog);
  tools.className='studyFilters';
  const search=node('input',null,tools);
  search.type='search';search.placeholder=sk?'Hľadať v záznamoch':'Find a view or source';
  search.setAttribute('aria-label',search.placeholder);
  const filter=node('select',null,tools);
  filter.setAttribute('aria-label','Camera status');
  filter.add(new Option('All records · '+rows.length,''));
  for(const status of ['Fitted','Estimated','Unplaced']){
    const n=rows.filter(r=>r.fit===status).length;
    if(n)filter.add(new Option(status+' · '+n,status));
  }
  filter.hidden=filter.length<2;
  tools.hidden=rows.length<7;
  const list=node('div',null,dialog);
  list.className='studyItems';
  function draw(){
    list.replaceChildren();
    for(const {title,note,go,fit,selected} of rows){
      if(filter.value&&fit!==filter.value||!matches(title+' '+(note||''),search.value))continue;
      const el=node(typeof go==='string'?'a':go?'button':'div',null,list);
      if(selected)el.setAttribute('aria-current','true');
      node('b',title,el);
      if(note)node('small',note,el);
      if(typeof go==='string'){
        el.href=studyURL(go);
        if(el.origin!==location.origin){el.target='_blank';el.rel='noopener noreferrer'}
        el.onclick=()=>dialog.close();
      }else if(go)el.onclick=()=>{dialog.close();go()};
    }
    if(!list.children.length)node('div',sk?'Žiadne výsledky':'No matches. Try another name or status.',list);
    list.scrollTop=0;
  }
  search.oninput=filter.onchange=draw;
  draw();
  dialog.showModal();
  if(!tools.hidden&&!matchMedia('(pointer:coarse)').matches)search.focus();
}
function render(){
  if(!current)return;
  if(dialog.open){deferred=true;return}
  const groups=sections(current,index);
  if(!bar.isConnected){
    document.querySelector('header.labHeader,header.studyNav')?.after(bar);
    document.querySelector('.studyTools')?.remove();
  }
  bar.replaceChildren();
  node('span',current.title,bar).title=current.title;
  for(const [key,names] of Object.entries(labels)){
    if(!groups[key].length)continue;
    const text=names[+!!current.sk];
    const button=node('button',text,bar);
    button.dataset.study=key;
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-expanded','false');
    if(key===current.active)button.setAttribute('aria-current','page');
    if(key==='tests'&&!current.sk){
      button.setAttribute('aria-label',text);
      button.replaceChildren();
      node('span','Related',button);
      button.append('Tests');
    }
    button.onclick=()=>{active=button;active.setAttribute('aria-expanded','true');open(key)};
  }
}
window.updateStudy=context=>{
  if(dialog.open)dialog.close();
  current=context;
  render();
};
if(!new URLSearchParams(location.search).has('fixed')){
  studyIndex().then(data=>{index=data;render()}).catch(()=>{ /* The page's own controls still work offline. */ });
}
