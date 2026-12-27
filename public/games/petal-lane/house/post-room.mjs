import {ink} from './atelier.mjs';
import {portals,west,east,back,stations} from './post-plan.mjs';
import {plaque} from './post-art.mjs';

const T=THREE,pi=Math.PI;
const {cream,white,blush,pink,lilac,velvet,berry,gold,brass,mint,oak,dark,shell,leaf}=ink;
const cedar=0x844653,teal=0x538780,coral=0xe55b6d;
export function sign(kit,map,x,y,z,w){
  kit.box(x,y,z,w+.092,w/4+.085,.085,brass);
  kit.mesh(new T.PlaneGeometry(w,w/4),new T.MeshBasicMaterial({map}),x,y,z+.044);
}
function rug(){
  return Art.texture(512,384,g=>{
    g.fillStyle='#a54b64';g.fillRect(0,0,512,384);
    for(const i of [6,12,38,42]){
      g.lineWidth=i===12?4:2;g.strokeStyle='#ffcb94';g.strokeRect(i,i,512-2*i,384-2*i);
    }
    for(let y=0;y<9;y++)for(let x=0;x<12;x++){
      const u=25+42*x,v=25+42*y;
      g.fillStyle=x*y===0||x===11||y===8?'#ffd3bf':'#b85c76';
      g.save();g.translate(u,v);g.rotate(pi/4);g.fillRect(-5,-5,10,10);g.restore();
    }
    g.translate(256,192);g.strokeStyle='#ffc597';g.lineWidth=3;
    for(let i=0;i<12;i++){
      g.rotate(pi/6);g.beginPath();g.ellipse(0,79,19,53,0,0,2*pi);g.stroke();
    }
    g.fillStyle='#872f51';g.beginPath();g.arc(0,0,69,0,2*pi);g.fill();g.stroke();
    g.strokeRect(-46,-28,92,56);g.beginPath();g.moveTo(-46,-28);
    g.lineTo(0,7);g.lineTo(46,-28);g.stroke();
    g.fillStyle='#ffbdad';
    g.fill(new Path2D('M0 19Q-33 -9 -6 -9L0 -4L6 -9Q33 -9 0 19'));
  });
}
export function furnishPost(kit){
  const {local,box,mesh,beam,path,pearl,ball,hoop,post,bow,heart,bloom,light,shade}=kit;
  const mid=(east+west)/2,door=plaque('Friend Post Office','بريد الأصدقاء');
  function envelope(x,y,z,s,c){
    box(x,y,z,s,.59*s,.034,c);
    for(const side of [-1,1]){
      beam(x+side*s*.493,y+s*.284,z+.022,x,y-s*.063,z+.022,.014*s,brass);
      beam(x+side*s*.49,y-s*.286,z+.022,x+side*s*.165,y+s*.034,z+.022,.012*s,brass);
    }
    heart(x,y-.058*s,z+.033,s*.23,berry);
  }
  function panel(x,w){
    box(x,2.4,0,w,4.8,.32,blush);
    for(const side of [-1,1]){
      box(x,.66,side*.172,w,1.32,.043,teal);
      for(const [y,h,c] of [[.14,.21,cream],[1.19,.042,gold],[1.32,.11,cream],[4.56,.11,brass],[4.67,.16,cream]]){
        box(x,y,side*.18,w,h,.106,c);
      }
      const n=Math.max(1,Math.round(w/1.04));
      for(let i=0;i<n;i++){
        const a=x+w*((i+.5)/n-.5);
        box(a,.707,side*.207,w/n-.16,.82,.043,mint);
        box(a,.707,side*.232,w/n-.23,.75,.026,teal);
        ball(a,.707,side*.255,.088,.088,.036,brass);
      }
    }
  }
  for(const {x,z,angle,width,gap} of portals)local(x,0,z,angle,()=>{
    const w=(width-gap)/2,r=gap/2,top=3.59-r;
    for(const side of [-1,1])panel(side*(r+w/2),w);
    const arch=new T.Shape();arch.moveTo(-r,4.8);arch.lineTo(-r,top);
    arch.absarc(0,top,r,pi,0,true);arch.lineTo(r,4.8);arch.closePath();
    mesh(new T.ExtrudeGeometry(arch,{depth:.32,bevelEnabled:false,curveSegments:16}),
      new T.MeshLambertMaterial({color:blush}),0,0,-.16);
    for(const facing of [0,pi])local(0,0,0,facing,()=>{
      kit.arch(0,0,.197,gap,3.59,cream,.18);
      kit.arch(0,0,.288,gap+.18,3.68,brass,.046);
      for(const s of [-1,1]){
        const a=s*(r+w/2);
        box(s*r,.19,.21,.36,.38,.25,cream);
        box(s*r,top,.22,.4,.127,.24,brass);
        hoop(a,2.57,.19,.68,brass);
        envelope(a,2.57,.25,.99,cream);
        bow(a,3.23,.29,.44,coral);
        for(let j=0;j<5;j++){
          const u=pi*.08*j;
          bloom(s*(r+.085)*Math.cos(u),top+(r+.085)*Math.sin(u),.313,.117,j%2?pink:cream);
        }
      }
      sign(kit,door,0,4.134,.238,2.81);
    });
  });
  local(mid,0,back,pi,()=>{
    panel(0,east-west);
    // A counter-height run of pigeonholes, with tiny brass label pulls.
    box(0,1.68,.38,10.5,3.36,.44,cedar);
    for(const [y,c] of [[.17,brass],[1.21,oak],[1.73,oak],[2.25,oak],[2.77,oak],[3.29,oak],[3.4,brass],[3.49,cream]]){
      box(0,y,.761,10.61,.089,.542,c);
    }
    for(let j=0;j<=12;j++){
      const x=(j-6)*.862;
      box(x,2.23,.75,.055,2.12,.51,oak);
      if(j===12)continue;
      for(let k=0;k<4;k++){
        const a=x+.43,y=1.47+k*.52,n=(j*7+3*k)%5;
        if(n<2){
          box(a,y,.84,.774,.44,.29,n?teal:coral);
          box(a,y,.99,.38,.153,.026,brass);
          box(a,y,1.01,.27,.076,.023,cream);
          pearl(a,y-.123,1,.055,brass);
        }else{
          for(let i=0;i<n-1;i++)box(a, y-.172+i*.042,.789,.716,.036,.364,i%2?blush:cream);
          if(n===3)envelope(a,y+.023,.93,.563,cream);
        }
      }
    }
    sign(kit,plaque('Girly Vibes','غيرلي فايبز'),0,4.052,.251,3.11);
    for(const s of [-1,1]){
      const pts=Array.from({length:15},(_,i)=>[s*(1.61+.248*i),4.32-.48*Math.sin(pi*i/14),.47]);
      path(pts,.02,brass);
      for(let i=1;i<14;i+=2)heart(pts[i][0],pts[i][1]-.115,.477,.215,i%4===1?berry:gold);
    }
  });
  mesh(new T.PlaneGeometry(8,5.42),new T.MeshLambertMaterial({map:rug()}),mid,.023,4.15,-pi/2);
  // Hanging postal mobile, suspended above head height.
  post(mid,4.42,4.1,.047,.76,brass);hoop(mid,4.08,4.1,.82,brass,true);
  for(let i=0;i<8;i++){
    const a=i*pi/4;
    local(mid+.82*Math.sin(a),4.08,4.1+.82*Math.cos(a),a,()=>{
      if(i%2)light(0,-.36,0,.73);
      else{
        post(0,-.26,0,.012,.52,brass);envelope(0,-.63,0,.431,cream);
        pearl(0,-.84,0,.068,gold);
      }
    });
  }
  local(stations.post[1],0,stations.post[2],pi,()=>{
    shade(0,.027,0,6,3.42);
    for(const s of [-1,1]){
      const x=s*1.555;
      box(x,.508,0,1.03,.923,1.52,teal);
      for(let j=0;j<3;j++){
        const y=.24+.286*j;
        box(x,y,.758,.94,.262,.081,mint);
        box(x,y,.802,.84,.201,.026,teal);
        for(const a of [-.2,.2])pearl(x+a,y,.84,.042,brass);
      }
      for(const a of [-.375,.375])post(x+a,.105,.64,.092,.21,brass);
      // Rolled writing paper, ribbon and a little parcel.
      box(s*1.848,1.24,-.49,.52,.25,.39,s===1?pink:mint);
      box(s*1.848,1.38,-.49,.55,.08,.41,cream);
      box(s*1.848,1.279,-.49,.066,.298,.421,berry);bow(s*1.848,1.46,-.49,.246);
      for(let j=0;j<3;j++){
        const a=s*((s===1?1.346:1.12)+.118*j);
        beam(a,1.172,-.63,a,1.172,-.146,.058,[lilac,shell,blush][j]);
        beam(a,1.172,-.45,a,1.172,-.39,.061,berry);
      }
    }
    box(0,.805,0,2.15,.32,1.54,teal);
    sign(kit,plaque('Writing desk','مكتب الكتابة'),0,.79,.788,1.02);
    for(const [y,h,w,d,c] of [[.961,.065,4.26,1.63,brass],[1.035,.102,4.34,1.68,oak],[1.092,.023,4.28,1.64,cream],[1.11,.014,1.79,1.52,brass],[1.121,.017,1.742,1.473,teal]]){
      box(0,y,0,w,h,d,c);
    }
    post(-1.36,1.15,.244,.18,.09,brass);ball(-1.36,1.26,.244,.178,.158,.163,0x493859);
    post(-1.36,1.386,.244,.118,.073,gold);post(-1.36,1.428,.244,.086,.017,0x332449);
    beam(-1.36,1.4,.24,-1.71,2.18,.26,.016,brass);
    for(let i=0;i<18;i++){
      const t=i/17,x=-1.451-.256*t,y=1.606+.56*t;
      const r=.14*Math.sin(.16+t*2.91);
      for(const s of [-1,1])beam(x,y,.237,x+r*(s-.52),y+r*(1+.37*s),.232,.021,i%4===1?blush:white);
    }
    for(let j=0;j<3;j++){
      const x=-.693+j*.061;
      beam(x,1.155,.54,x-.058,1.155,-.19,.026,[pink,gold,lilac][j]);
      beam(x-.058,1.155,-.19,x-.063,1.155,-.27,.017,dark);
    }
    post(1.776,1.205,.271,.226,.187,coral);
    post(1.776,1.32,.271,.245,.069,brass);
    post(1.776,1.37,.271,.137,.032,berry);
    bloom(1.776,1.375,.28,.106,pink);
  });
  local(stations.mailbox[1],0,stations.mailbox[2],pi,()=>{
    shade(0,.03,0,4.38,2.53);
    for(const s of [-1,1]){
      const x=s*1.306;
      box(x,.57,-.55,.59,1.14,.65,teal);
      box(x,1.14,-.55,.65,.111,.71,brass);
      for(let i=0;i<7;i++){
        const a=x+.19*Math.sin(i*2.4),y=1.36+.29*Math.cos(i*.92)**2;
        beam(x,1.2,-.55,a,y,-.494,.015,leaf);
        bloom(a,y,-.5+.137*Math.cos(i),.118,i%3?[lilac,pink][i%2]:cream);
      }
    }
  });
}
