(()=>{
'use strict'
const sk=slovakFormatter(%%DICTIONARY%%)
const storageKey='zborov.locale',root=document.documentElement,get=id=>document.getElementById(id)
let lang='sk'
try{if(localStorage.getItem(storageKey)==='en')lang='en'}catch{}
const menu=get('worldMenu'),toggle=get('worldToggle')
const headings=[...menu.querySelectorAll('[data-lang]')]
const originals=new WeakMap()
const tracked=['title','alt','aria-label','aria-description','placeholder','label']
function apply(element,property,source,write){
 if(source==null)return
 let fields=originals.get(element)
 const prior=fields?.[property]
 const original=prior?.[1]===source?prior[0]:source
 const value=lang==='en'?original:sk(original)
 if(value===source)return
 if(!fields){fields=Object.create(null);originals.set(element,fields)}
 fields[property]=[original,value]
 write(value)
}
function visit(n){
 if(n.nodeType===3){
  if(n.parentElement&&!n.parentElement.closest('script,style,pre,noscript,[translate="no"]'))apply(n,'text',n.data,s=>n.data=s)
  return
 }
 if(n.nodeType!==1||n.matches('script,style,pre,noscript,[translate="no"]'))return
 if(n.hasAttributes())for(const name of tracked)if(n.hasAttribute(name))apply(n,name,n.getAttribute(name),s=>n.setAttribute(name,s))
 if(n.matches('meta[name="description"]'))apply(n,'content',n.content,s=>n.content=s)
 for(let c=n.firstChild;c;c=c.nextSibling)visit(c)
}
function setLanguage(value,save=true){
 lang=value==='en'?'en':'sk'
 root.lang=lang
 if(save)try{localStorage.setItem(storageKey,lang)}catch{}
 for(const b of headings)b.setAttribute('aria-pressed',String(b.dataset.lang===lang))
 visit(root)
 const credits=get('projectCredits')
 if(credits)credits.textContent=JSON.parse(get('creditText').textContent)[lang]
 document.dispatchEvent(new CustomEvent('languagechange',{detail:lang}))
}
function close(){menu.close();toggle.setAttribute('aria-expanded','false')}
toggle.addEventListener('click',()=>{
 if(menu.open){close();return}
 menu.showModal();toggle.setAttribute('aria-expanded','true');menu.scrollTop=0
})
get('menuClose').onclick=close
menu.addEventListener('close',()=>toggle.setAttribute('aria-expanded','false'))
menu.addEventListener('click',e=>{
 if(e.target===menu){
  const r=menu.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
 }
 if(e.target.closest('.menuLinks a,.menuLinks button'))close()
},true)
for(const b of headings)b.onclick=()=>{setLanguage(b.dataset.lang);close()}
window.addEventListener('storage',e=>{if(e.key===storageKey)setLanguage(e.newValue,false)})
window.addEventListener('pageshow',e=>{if(e.persisted)try{setLanguage(localStorage.getItem(storageKey),false)}catch{}})
// Only watch text and labels. WebGL draws and slider/style changes are not observed.
const observer=new MutationObserver(records=>{
 for(const r of records){
  if(r.type==='childList'){
   for(const n of r.addedNodes)if(n.isConnected)visit(n)
  }else if(r.target.isConnected)visit(r.target)
 }
})
setLanguage(lang,false)
observer.observe(root,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:tracked})
window.siteText=s=>lang==='sk'?sk(s):s
})()
