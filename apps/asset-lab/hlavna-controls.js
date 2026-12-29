import {streetWalk} from './renderer/navigation.js';
import {buildStreetGround,pedestrian} from './renderer/street-ground.js';
import {kosiceGround} from './assets/scenes/kosice-ground.js';

// Step off the guided path at the current distance. Pausing, pointer drags
// and walking never change the saved point on the comparison route.
export function manualWalk(live,canvas,guide){
  const sk=navigator.language.startsWith('sk');
  const button=document.getElementById('freeWalk'),pad=document.getElementById('walkPad');
  const help=document.getElementById('walkHelp'),guided=document.getElementById('walk');
  let active=false,ground;
  const walk=streetWalk({canvas,pad,view:live,fov:65,enabled:()=>active});
  function label(){
    button.setAttribute('aria-pressed',String(active));
    button.textContent=active?(sk?'Späť na trasu':'Back to route'):(sk?'Voľná chôdza':'Walk freely');
    help.textContent=active?(sk?'Pohyb WASD, šípky alebo ovládač · Pohľad ťahaním, IJKL alebo Ctrl+šípky':'Move with WASD, arrows or the pad · Look with drag, IJKL or Ctrl+arrows'):'';
    pad.hidden=!active;
    guided.hidden=active;
  }
  function leave(){
    if(!active)return;
    walk.leave();active=false;label();
  }
  button.hidden=false;label();
  button.onclick=()=>{
    if(active){leave();guide.update();return}
    guide.pause();
    ground??=kosiceGround(live,buildStreetGround);
    const {eye,target}=guide.pose();
    active=true;label();
    walk.enter(pedestrian(ground,[eye[0],eye[2]]),target,eye);
    canvas.focus({preventScroll:true});
  };
  return {leave,dispose(){leave();walk.dispose();button.onclick=null}};
}
