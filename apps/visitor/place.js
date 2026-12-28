// Each page owns its era controls. Preserve the browser's back/forward history.
const place=document.getElementById('visitPlace');
const here=place.value;
place.onchange=()=>{
  const next=place.value;
  place.value=here;
  if(next!==here)location.assign(next);
};
place.onkeydown=e=>e.stopPropagation();
window.addEventListener('pageshow',()=>{place.value=here});
function label(){
  const sk=document.documentElement.lang==='sk';
  place.setAttribute('aria-label',sk?'Miesto':'Place');
  document.getElementById('era').setAttribute('aria-label',sk?'Obdobie':'Era');
}
new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
label();
const heading=document.querySelector('.brand h1');
if(heading){
  // Keep the castle name, without repeating the village name below the picker.
  const update=()=>{heading.hidden=heading.textContent===place.selectedOptions[0].textContent};
  new MutationObserver(update).observe(heading,{childList:true,subtree:true,characterData:true});
  update();
}
// Street eras have independent bundles. The village engine handles its own
// in-place era changes, including camera continuity and the existing hash.
for(const button of document.querySelectorAll('#era [data-href]')){
  button.onclick=()=>location.assign(button.dataset.href);
}
