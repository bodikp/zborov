export function touchPreference(){
 const grab=document.getElementById('grabView'),turn=document.getElementById('turnView')
 let dragScene=true
 try{dragScene=localStorage.getItem('zborov.touch')!=='turn'}catch{}
 function chooseDrag(on){
   dragScene=on
   for(let [b,active]of [[grab,on],[turn,!on]]){
    b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active))
   }
 }
 chooseDrag(dragScene)
 grab.onclick=turn.onclick=e=>{chooseDrag(e.currentTarget===grab);try{localStorage.setItem('zborov.touch',dragScene?'grab':'turn')}catch{}}

 return ()=>dragScene
}
