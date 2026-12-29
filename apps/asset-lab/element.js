export const el=(parent,tag,text,cls)=>{
  const n=document.createElement(tag);
  if(text!=null)n.textContent=text;
  if(cls)n.className=cls;
  parent.append(n);
  return n;
};
export const link=(parent,text,href)=>{
  const a=el(parent,'a',text);
  a.href=href;
  return a;
};
export const button=(parent,text,onclick)=>{
  const b=el(parent,'button',text);b.type='button';b.onclick=onclick;
  return b;
};
