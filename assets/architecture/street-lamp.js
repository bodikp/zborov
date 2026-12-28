// Cast iron post with six panes, a ribbed foot and a spun cap.
// The socket sits on the paving at (x,0,z). Height includes the finial.
import {elevation,turn,wall} from './stonework.js';
const iron=0x373836;

export function streetLamp(batch,x,z,height=5.536){
  const scale=height/5.536;
  const point=([u,y,v])=>[x+(u-x)*scale,y*scale,z+(v-z)*scale];
  const b=scale===1?batch:{
    quad:(m,c,a,b,d,e,...rest)=>batch.quad(m,c,point(a),point(b),point(d),point(e),...rest)
  };
  const lip=0x575446;
  turn(b,x,z,[[0,.186],[.09,.187,iron,'metal'],[.131,.201,lip,'metal'],
    [.173,.156,iron,'metal'],[.352,.149,iron,'metal'],[.811,.111,iron,'metal'],
    [1.024,.118,lip,'metal'],[1.058,.137,iron,'metal'],[1.119,.098,iron,'metal'],
    [1.148,.076,lip,'metal'],[3.574,.052,iron,'metal'],[3.646,.094,lip,'metal'],
    [3.808,.059,iron,'metal'],[3.913,.141,iron,'metal'],[3.999,.093,lip,'metal']],12);
  turn(b,x,z,[[3.976,.106],[4.048,.282,iron,'metal'],[4.098,.284,lip,'metal'],
    [4.915,.407,0xd8cba6,'enamel'],[4.972,.458,iron,'metal'],[5.028,.499,lip,'metal'],
    [5.061,.399,iron,'metal'],[5.214,.127,iron,'metal'],[5.282,.083,lip,'metal'],
    [5.353,.059,iron,'metal'],[5.391,.069,lip,'metal'],[5.536,.009,iron,'metal']],6);
  for(let k=0;k<6;k++){
    const a=(2*k+1)*Math.PI/6,f=elevation(b,wall(x,z,a));
    f.strip('metal',iron,[.275,4.051],[.407,4.948],.024,.054);
    f.strip('metal',iron,[.275,4.051],[.407,4.948],-.024,.054);
    f.box('metal',iron,.116,.639,0,.036,.677,.029);
    f.strip('metal',lip,[.087,3.811],[.241,4.08],.007,.035);
  }
}
