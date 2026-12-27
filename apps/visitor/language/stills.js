// Offer real offline frames of the requested stop when the GPU is unavailable.
;(()=>{
 const $=id=>document.getElementById(id)
 const page=$('splash'),old=$('static'),text=$('loading')
 const list=['Municipal cemetery','Cemetery path','Military cemetery','Jewish cemetery']
 let previous=-1
 function show(){
  const m=location.hash.match(/^#2026\/village-(\d+)$/)
  const id=m?Number(m[1]):!location.hash?3:-1
  if(id<0)return
  const n=id-189,grave=n>=0&&n<4
  const target=grave?n+121:window.frameStops.indexOf(id)
  const photo=target<0?85:target
  if(previous===id)return
  previous=id
  page.classList.add('offline')
  page.querySelector('p').textContent=grave?list[n]:target<0?'Village overview':'Zborov · 2026'
  text.textContent='Still view · WebGL 2 is required for walking'
  const img=document.createElement('img'),anchor=document.createElement('a')
  const url='media/sun/'+photo+'.webp'
  anchor.id='staticView';anchor.href=url
  img.src=url;img.alt=grave?list[n]:'Zborov · 2026'
  anchor.append(img)
  $('staticView')?.remove()
  page.insertBefore(anchor,page.lastElementChild)
  const row=old.querySelector('.row')
  row.replaceChildren()
  function link(label,dest){
   const a=document.createElement('a');a.textContent=label;a.href=dest;row.append(a)
  }
  if(grave){
   link('Aerial map','atlas.html#d'+[0,0,1,2][n])
   for(let k=0;k<4;k++)if(n!==k)link(list[k],'#2026/village-'+(189+k))
  }else{
   link('Aerial map','atlas.html');link('Village comparisons','compare.html#'+photo)
   link('Cemetery','#2026/village-189')
  }
  link('Three.js','media/raster/'+photo+'.webp')
  link('Try basic lighting','?lite=1'+location.hash)
 }
 window.showStill=show
 window.addEventListener('hashchange',()=>{if(!page.hidden&&page.classList.contains('offline'))show()})
})()
