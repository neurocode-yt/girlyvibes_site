import {ink} from './atelier.mjs';
const {white,cream,gold,pink,lilac}=ink;
const T=THREE,plum=0x472138;
const orb=new T.SphereGeometry(1,20,14);
const satin=new T.MeshPhongMaterial({shininess:18,specular:0x271822});

// Smooth cheeks, fringe and eyes all use the same geometry and a single
// submission per head. The table settings use the estate's shared batches.
export function visitorFace(k,head,i,skin,hair,dress){
  const parts=[],o=new T.Object3D(),side=i?-1:1;
  const oval=(x,y,z,w,h,d,c,a=0)=>{
    o.position.set(x,y,z);o.rotation.z=a;o.scale.set(w,h,d);o.updateMatrix();
    parts.push([o.matrix.clone(),c]);
  };
  oval(0,.043,-.076,.409,.405,.345,i===2?dress:hair);
  oval(0,-.022,.032,.357,.356,.337,skin);
  for(const s of [-1,1]){
    oval(s*.348,-.051,.048,.053,.083,.058,skin);
    oval(s*.363,-.129,.091,.032,.042,.028,gold);
    oval(s*.133,-.059,.344,.051,.076,.031,plum);
    oval(s*.133,-.078,.364,.04,.043,.015,i?0x6f423a:0x524275);
    oval(s*.134,-.047,.375,.032,.045,.012,0x2b1831);
    oval(s*.133-.014,-.028,.389,.017,.021,.008,white);
    oval(s*.133+.017,-.074,.384,.008,.009,.006,white);
    oval(s*.183,-.019,.349,.03,.009,.009,plum,s*.55);
    oval(s*.131,.051,.351,.054,.01,.008,hair,-s*.08);
    oval(s*.198,-.14,.283,.06,.032,.028,i?0xcf705d:0xff978b,s*.19);
    if(i===2){
      // The silk border follows the cheeks, leaving the eyes clear.
      oval(.36*s,.04,-.013,.112,.392,.324,dress,s*.087);
      oval(.39*s,-.268,-.058,.136,.184,.246,dress,s*.3);
      oval(.339*s,.011,.227,.036,.232,.043,0x82d5c1,s*.22);
    }else if(i){
      for(let j=0;j<5;j++){
        const x=s*(.344+.031*Math.sin(j*1.74));
        oval(x,.111-j*.107,.024+j*.016,.109,.155,.143,hair,s*(j%2?.45:-.26));
        oval(x,.116-j*.107,.149+j*.016,.046,.073,.023,0x5d3646,s*.32);
      }
    }else{
      oval(.344*s,.027,.098,.093,.256,.114,hair,s*.18);
      oval(.316*s,.321,-.045,.156,.169,.161,hair);
      oval(.316*s,.286,.042,.153,.031,.117,dress,-s*.27);
    }
    if(i===2)oval(s*.141,.272,.266,.252,.137,.115,dress,s*.32);
    else for(let j=0;j<3;j++)oval((.048+.102*j)*s,.268-.031*j,.267-j*j*.025,.112,.167,.105,hair,s*.44);
  }
  for(let j=-4;j<=4;j++)oval(.014*j,-.179+j*j*.00156,.34+j*j*.00023,.011,.008,.008,plum,j*.175);
  for(let j=-5;j<=5;j++){
    const a=j*.216;
    oval(.338*Math.sin(a),.29*Math.cos(a)+.039,.385-.078*a*a,.023,.026,.023,j%2?gold:cream);
  }
  const batch=new T.InstancedMesh(orb,satin,parts.length),colour=new T.Color();
  parts.forEach(([m,c],n)=>{batch.setMatrixAt(n,m);batch.setColorAt(n,colour.setHex(c))});
  batch.computeBoundingSphere();head.add(batch);
  k.inGroup(head,()=>{
    if(i===2)k.bloom(.309,-.176,.235,.106,white);
    else if(i)for(let j=0;j<3;j++)k.bloom(-side*(.17+.09*j),.358-.076*j,.276,.092,[white,pink,lilac][j]);
    else k.bow(-.23,.292,.377,.224,dress);
  });
}
