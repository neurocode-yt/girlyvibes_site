import {ink} from './atelier.mjs';
import {rise,spots} from './layout.mjs';

// Static frame and drapes belong to the suite. Only the quilt, curtain lining,
// bolster and lampshades share the swatch selected by the player.
export function canopy(kit,floor,level){
  const {inGroup,group,local,box,ball,beam,post,bow,pearl,shade,heart,hoop,glow,light}=kit;
  const {white,cream,blush,brass,gold,berry,oak,sand}=ink;
  const [f,x,z]=spots.bed,y=rise*f;
  let fabric,shades,lights;
  inGroup(level,()=>{
    floor(x,z,y+.012,7.3,6.56,'carpet');
    lights=group();shades=group();
    local(x,y,z,0,()=>{
      shade(0,.013,0,6.43,6.48);
      box(0,.41,0,4.15,.43,4.53,sand);
      box(0,.583,0,4.22,.088,4.57,brass);
      box(0,.828,0,4.04,.45,4.42,cream);
      // A tufted headboard edged with small brass buttons.
      box(0,1.44,-2.14,4,.98,.17,cream);
      ball(0,1.94,-2.14,2.05,.94,.169,brass);
      ball(0,1.94,-2.08,1.97,.86,.181,blush,0,0,0,'silk');
      for(let k=-3;k<=3;k++){
        pearl(k*.471,1.97,-1.902,.043,brass);
        if(Math.abs(k)<3)pearl(k*.472,2.34,-1.92,.046,white);
      }
      for(const s of [-1,1]){
        for(const v of [-1,1]){
          const X=2.01*s,Z=2.19*v;
          post(X,2.046,Z,.097,4.08,cream);
          for(const yy of [.13,.57,1.32,3.58,4.076])post(X,yy,Z,.135,.091,brass);
          ball(X,4.21,Z,.115,.187,.115,gold);
          for(let j=0;j<4;j++){
            const c=j%2?white:blush;
            ball(X-s*(.12+.079*j),2.76,Z,.143,1.34,.114,c,0,0,s*.18,'silk');
            ball(X-s*(.09+.077*j),.876,Z,.125,.793,.115,c,0,0,-s*.19,'silk');
          }
          bow(X,1.566,Z+.126,.484,berry);
        }
        beam(s*2,3.98,-2.19,s*2,3.98,2.19,.082,gold);
        beam(-2,3.98,s*2.19,2,3.98,s*2.19,.077,gold);
        ball(s*.91,1.31,-1.515,.957,.347,.51,white,.18,0,s*.083,'silk');
        ball(s*.73,1.358,-1.107,.56,.41,.261,blush,-.2,0,-s*.18,'silk');
        shade(s*2.88,.022,-1.7,1.72,1.72);
        box(s*2.88,.487,-1.7,1.027,.82,.936,oak);
        box(s*2.88,.926,-1.7,1.11,.11,1.04,cream);
        for(const yy of [.33,.68]){
          box(s*2.88,yy,-1.234,.92,.296,.079,sand);
          pearl(s*2.88,yy,-1.171,.064,gold);
        }
        post(s*2.88,1.382,-1.7,.036,.823,brass);
        inGroup(lights,()=>{
          pearl(s*2.88,1.82,-1.7,.12,0xffe7ad,'light');
          glow(s*2.88,1.867,-1.409,1.24);
        });
      }
      box(0,4.015,0,4.12,.083,4.46,cream);
      bow(0,3.807,2.482,1.14,berry);heart(0,3.83,2.633,.204,gold);
      for(let i=-6;i<=6;i++)pearl(i*.263,.416,2.29,.036,brass);
      fabric=group();
      inGroup(fabric,()=>{
        box(0,.974,.679,4.106,.26,3.205,white,0,0,0,'silk');
        for(let i=-4;i<=4;i++){
          for(let j=0;j<6;j++){
            ball(i*.446,1.064,-.554+.495*j,.315,.12,.361,white,0,0,0,'silk');
          }
          ball(i*.446,.937,2.235,.284,.268,.129,white,0,0,0,'silk');
        }
        ball(0,1.419,-.814,.68,.266,.246,white,0,0,0,'silk');
        for(const s of [-1,1]){
          ball(s*.96,3.879,2.21,1.09,.289,.147,white,0,0,s*.127,'silk');
          inGroup(shades,()=>ball(s*2.88,1.871,-1.7,.367,.267,.367,white,0,0,0,'silk'));
        }
      });
      for(const s of [-1,1]){
        box(s*1.669,1.19,.7,.073,.022,2.97,gold);
        box(0,1.19,.699+s*1.371,3.91,.019,.068,cream);
      }
      heart(0,1.454,-.568,.236,brass);
    });
  });
  let current=-1;
  return function change(index,dim=false,windowColor=-1){
    const key=2*index+Number(dim)+8*(windowColor+1);
    if(key===current)return;
    lights.visible=!dim;
    for(const g of [fabric,shades])for(const part of g.children){
      if(current===-1)part.material=part.material.clone();
      const swatch=g===shades&&windowColor>=0?windowColor:index;
      part.material.color.set([0xf78da9,0xbc99ee,0x71cfbc,0xf3b376][swatch]);
      if(dim)part.material.color.multiplyScalar(g===fabric?.69:.21);
    }
    current=key;
  };
}
