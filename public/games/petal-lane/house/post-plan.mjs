// The two arches and their solid returns are shared by the model and walker.
export const stations={post:[1,16.16,7.58],mailbox:[1,21,7.58]};
export const front=.36,back=9.52,west=12.94,east=23.8;
export const portals=[
  {x:(west+east)/2,z:front,width:east-west,gap:3.64,angle:Math.PI},
  {x:west,z:(front+back)/2,width:back-front,gap:2.84,angle:-Math.PI/2},
];
export const inOffice=p=>p.floor===1&&p.x>west&&p.z>front&&p.z<back;
export function guardPost(block,rise){
  for(const {x,z,width,gap,angle} of portals){
    const length=(width-gap)/2,offset=(length+gap)/2;
    for(const s of [-1,1]){
      if(angle===Math.PI)block(x+s*offset,z,length,.32,rise,rise);
      else block(x,z+s*offset,.32,length,rise,rise);
    }
  }
  block((west+east)/2,back,east-west,.32,rise,rise);
  // A bank of pigeonholes fills the recess behind both counters.
  block((west+east)/2,8.99,east-west,1.04,rise,3.52);
  block(stations.post[1],7.68,4.36,1.89,rise,1.39);
  block(stations.mailbox[1],7.9,3.36,1.51,rise,2.96);
}
