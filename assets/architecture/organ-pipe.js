// Façade flue pipe in a local elevation, front facing +z. Dimensions in
// metres. The foot, flattened lip and cut mouth face the congregation.
export function fluePipe(f,u,base,top,z,r,lip,metal='burnishedSheet'){
  const silver=0xe3dfd8,rim=0xf6f4ed,inside=0x413536;
  const levels=[[base,.192,1],[lip-r*1.63,.889,1],[lip-r*1.36,1,.819],
    [lip-r*.26,1,.768],[lip+r*.189,1,.768],[lip+r*1.209,1,.818],
    [lip+r*1.836,1,1],[top-r*.149,1,1],[top,1.016,1],[top,.872,1],
    [top-1.56*r,.857,1],[top-1.56*r,0,1]];
  const point=(i,[y,w,c])=>{
    const a=i*Math.PI/12;
    return [u+w*r*Math.sin(a),y,z+w*r*Math.min(Math.cos(a),c)];
  };
  for(let j=1;j<levels.length;j++){
    const a=levels[j-1],b=levels[j];
    for(let i=-12;i<12;i++){
      const mouth=j===4&&i>=-3&&i<3;
      if(mouth)continue;
      const tint=j>9?inside:j===8||j===9?rim:j<3?0xb4afa9:silver;
      f.quad(metal,tint,point(i,a),point(i+1,a),point(i+1,b),point(i,b));
    }
  }
  f.pane('metal',0x241d19,u,lip-r*.035,z+r*.61,r*1.63,r*.72);
  for(const t of [-1,1])f.box(metal,rim,u,lip+r*(t<0?-.297:.224),z+r*.763,r*1.411,r*.085,r*.102);
}
