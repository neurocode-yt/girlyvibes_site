import {ink} from './atelier.mjs';
const T=THREE,pi=Math.PI;
const {gold,brass,cream,blush,leaf,berry,pink,white,velvet}=ink;

// The ridge fits over the closed strip between the gallery entrances. The
// balcony is one level below and both routes to the Skybridge stay clear.
export function castle(k,outer,windowBay){
  const {box,post,beam,ball,pearl,bloom,local,mesh,inGroup,heart,group}=k;
  const random=Art.random(2456);
  const shingles=Art.texture(512,256,g=>{
    g.fillStyle='#453049';g.fillRect(0,0,512,256);
    for(let j=-1;j<=8;j++){
      const y=j*32;
      for(let i=-1;i<9;i++){
        const x=i*64+32*(j&1);
        g.beginPath();g.moveTo(x,y);g.lineTo(x+64,y);g.lineTo(x+64,y+19);
        g.bezierCurveTo(x+64,y+48,x,y+48,x,y+19);g.closePath();
        g.fillStyle=['#79506f','#845474','#704663','#684560','#8b5e7c'][Math.floor(random()*5)];g.fill();
        g.lineWidth=2;g.strokeStyle='#57394f';g.stroke();
        g.beginPath();g.moveTo(x+6,y+21);g.quadraticCurveTo(x+14,y+38,x+39,y+36);
        g.strokeStyle='#e4a6b789';g.stroke();
      }
    }
  });
  shingles.wrapS=shingles.wrapT=T.RepeatWrapping;
  const slate=new T.MeshPhongMaterial({map:shingles,name:'slate',specular:0x5c3540,shininess:14,side:T.DoubleSide});
  function tiled(geometry,u,v,...pos){
    const uv=geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,u*uv.getX(i),v*uv.getY(i));
    return mesh(geometry,slate,...pos);
  }
  // Staggered, recessed mortar lines over the blank stretches of wall.
  const stone=Art.texture(256,256,g=>{
    for(let j=0;j<4;j++){
      const y=j*64;
      for(let i=-1;i<=2;i++){
        const x=i*128+(j&1)*64;
        g.strokeStyle='#7d514133';g.lineWidth=2;g.strokeRect(x,y,128,64);
        g.strokeStyle='#ffffe272';g.strokeRect(x+2,y+2,124,60);
      }
    }
  });
  stone.wrapS=stone.wrapT=T.RepeatWrapping;
  const courses=new T.MeshBasicMaterial({map:stone,transparent:true,depthWrite:false});
  function wall(x,y,w,h){
    const geo=new T.PlaneGeometry(w,h),uv=geo.attributes.uv;
    for(let i=0;i<4;i++)uv.setXY(i,(x+(uv.getX(i)-.5)*w)/3.2,(y+(uv.getY(i)-.5)*h)/2.12);
    mesh(geo,courses,x,y,17.149);
  }
  const profile={towers:[],dormers:[],ridge:null};
  inGroup(outer,()=>{
    profile.ridge=tiled(new T.PlaneGeometry(20.44,4.11),5.1,1.74,0,16.19,18.19,-.501);
    // The lower edge is forward (+Z). The ridge at the back is a brass comb.
    box(0,14.41,19.21,20.64,.21,.19,cream);
    box(0,14.57,19.19,20.56,.061,.17,brass);
    box(0,18.04,17.2,20.5,.132,.145,brass);
    beam(-10.22,18.34,17.2,10.22,18.34,17.2,.023,gold);
    for(let i=-20;i<=20;i++){
      const x=i*.506;
      post(x,18.22,17.2,.024,.43,gold);pearl(x,18.46,17.2,.058,brass);
    }
    wall(0,7.19,47.9,4.76);
    for(const side of [-1,1]){
      wall(13.43*side,2.38,21.06,4.76);
      wall(16.26*side,12,15.4,4.76);
      const x=17.85*side;
      profile.towers.push(tiled(new T.ConeGeometry(2.97,6.56,40,5,true),4.7,3.25,x,17.87,18));
      for(let j=0;j<12;j++){
        const a=j*pi/6;
        beam(x+2.97*Math.sin(a),14.59,18+2.97*Math.cos(a),x,21.14,18,.024,0x57364d);
      }
      for(const y of [14.6,14.74,20.85,21.14])post(x,y,18,y<15?3:.23,.082,brass);
      ball(x,21.45,18,.214,.287,.214,brass);beam(x,21.45,18,x,22.65,18,.046,gold);
      const drum=new T.CylinderGeometry(2.451,2.451,15.52,56,1,true),uv=drum.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,5*uv.getX(i),7*uv.getY(i));
      mesh(drum,courses,x,6.87,18);
      for(const base of [3.24,8.05]){
        const xx=side*base;
        const dormer=group(xx,14.58,18.94);profile.dormers.push(dormer);
        inGroup(dormer,()=>{
          box(0,.93,0,1.83,1.84,1.04,cream);
          local(0,.12,.54,0,()=>windowBay(1.33,1.56));
          box(0,.06,.56,2.08,.17,.23,cream);
          for(const s of [-1,1]){
            box(.52*s,2.11,.01,1.35,.23,1.32,0x60415f,0,0,-s*.63);
            beam(s*1.09,1.79,.702,0,2.57,.702,.069,cream);
            beam(s*1.09,1.72,.74,0,2.48,.74,.024,brass);
          }
          post(0,2.67,.07,.03,.39,brass);pearl(0,2.87,.07,.079,gold);
          heart(0,2.03,.594,.215,berry);
        });
      }
      // Raised stone surrounds and climbing roses stay against the wall.
      const y=4.97;
      beam(0,9.47,17.5,3.49*side,8.17,17.5,.123,cream);
      beam(3.49*side,8.17,17.5,3.49*side,4.91,17.5,.123,cream);
      post(3.54*side,2.36,17.58,.127,4.76,cream);
      for(let i=0;i<34;i++){
        const h=.34+i*.244,x=side*(3.48+.23*Math.sin(i*.45)),z=17.76;
        ball(x,h,z,.18+random()*.1,.20,.13,leaf);
        ball(x+.24*Math.sin(i),h-.077,z+.062,.144,.076,.103,0x809957,0,0,i*.82);
        if(i%2===0)bloom(x+.14*Math.sin(i*.61),h+.022,z+.141,.12+.134*random(),[blush,pink,velvet][i%3]);
      }
      for(const x of [6.5,13.3]){
        const cx=side*x;
        for(let i=0;i<13;i++){
          const a=i*pi/12;
          const dx=1.98*Math.cos(a),dy=1.94*Math.sin(a);
          ball(cx+dx,y+2.38+dy,17.61,.281,.151,.142,leaf,0,0,a-pi/2);
          if(i%2===0)bloom(cx+dx,y+2.38+dy,17.74,.18,i%4?pink:white);
        }
      }
      const lamp=side*3.47;
      beam(lamp,2.18,17.58,lamp,2.54,18.03,.054,brass);
      post(lamp,2.86,18.03,.176,.55,0xffde94,'light');
      for(const y of [2.56,3.15])post(lamp,y,18.03,.233,.089,brass);
      for(const dx of [-.176,.176])post(lamp+dx,2.86,18.03,.024,.57,brass);
      k.cone(lamp,3.32,18.03,.252,.26,brass);
    }
  });
  return profile;
}
