// MP-167, hand-read cross sections in the local street-wall frame, metres.
// At depth z, does either generated approach pass through a visible strip?
// A strip can serve both cars and people. It does not identify the door.
// Never give these marks to the generator. Excludes explicit drive gates.
export const crossings=[
 // key, z, one or more [left,right] intervals
 [118630633,6,[5,8]],
 [118630516,6,[4,7]],
 [118630650,6,[4,6.5]],
 [118630657,5,[-5,6]],
 [118630346,2,[-7,-5],[6,10]],
 [118630550,3,[-13,-8],[6,10]],
 [50952030,3,[-5,-1],[0,3]],
 [50952381,6,[-6,-4]],
 [51102851,3,[-7,-5],[3,8]],
 [51102864,5,[4.5,6.5]],
 [51103039,7,[3,5]],
 [51103057,3,[-11,-8],[6,9]],
 [51103153,2,[3.5,7]],
 [51103177,2,[6,9]],
 [51103178,3,[-10,-7],[4,10]],
 [70824974,4,[-2,.5]],
 [70825036,4,[-2,2]],
 [70825163,3,[-10,-8]],
 [70825181,3,[-13,-9],[5,9]],
 [70825318,3,[-9,-7],[5,9]],
 [70825321,3,[-9,-7],[5,9]],
 [70825326,5,[-9,-5]],
 [70825359,4,[-6,-2],[-1,1]],
 [70825403,3,[-4,2]],
 [70825437,6,[-6,-5],[5,9]],
 [70825446,5,[-12,-8],[6,7],[8,12]],
 [70825491,4,[-9,-5],[4,7]],
 [70825638,4,[-6,-2]],
 [70825840,3,[-14,-8]],
 [70826056,6,[-9,-5],[7,11]],
 [756875691,4,[1,7]],
 [756875700,6,[-7,-2]],
 [993147942,6,[4,14]],
 [993147945,5,[4,6],[7,12]],
 [993213744,4,[0,12]],
 [1480053843,2,[-8,7]]
];
export function matches(plan,[,z,...strips]){
 return plan.ok&&[plan.walk,plan.drive].some(route=>route?.path.some(([x,y],i,path)=>{
  if(!i)return false;
  const [u,v]=path[i-1];
  if(z<v||z>y||y===v)return false;
  const at=u+(x-u)*(z-v)/(y-v);
  return strips.some(([a,b])=>a-.75<=at&&at<=b+.75);
 }));
}
