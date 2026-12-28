import {ink} from './atelier.mjs';
import {ease} from './room-tools.mjs';
import {visitorFace} from './visitor-face.mjs';
import {guestAt,visitors} from './cafe-friends.mjs';

const {cream,gold,white}=ink,pi=Math.PI;

// Work in the existing chair's local space. Its back is at +Z. The head
// faces the saucer, and the greeting hand stays clear of the table number.
export function terraceGuest(k,table,hit){
  const i=guestAt(table),[skin,hair,dress,trim]=visitors[i].colors;
  const {group,inGroup,ball,post,pearl,bow,beam,hoop}=k;
  const body=group(0,0,1.126);
  body.rotation.y=pi;
  let head,elbow;
  inGroup(body,()=>{
    head=group(0,1.772,.04);
    visitorFace(k,head,i,skin,hair,dress);
    hit.add(head,'wave',0,0,.248,.397);
    ball(0,.793,.095,.345,.202,.325,dress,0,0,0,'silk');
    ball(0,1.077,0,.263,.359,.193,dress,0,0,0,'silk');
    post(0,1.393,0,.098,.206,skin);
    for(const side of [-1,1]){
      post(.147*side,.435,.361,.066,.496,cream);
      ball(.147*side,.153,.421,.1,.089,.144,dress);
      bow(.147*side,.219,.518,.096,trim);
      ball(.222*side,1.249,0,.126,.138,.138,trim,0,0,0,'silk');
      ball(.092*side,1.343,.106,.117,.058,.07,white,0,0,side*.27);
    }
    if(i===2){
      ball(0,1.385,.026,.317,.17,.238,dress,0,0,-.2,'silk');
      ball(-.099,1.333,.147,.234,.089,.102,trim,0,0,.36,'silk');
    }else bow(0,1.239,.183,.167,trim);
    for(let j=0;j<3;j++)pearl(0,1.133-j*.067,.188,.017,gold);
    // Left palm on the lap. The other forearm pivots at the elbow.
    beam(-.231,1.213,.04,-.291,1,.154,.075,dress);
    beam(-.291,1,.154,-.153,.96,.317,.062,skin);
    ball(-.152,.966,.322,.069,.058,.075,skin);
    beam(.226,1.247,0,.389,1.135,.113,.076,dress);
    elbow=group(.389,1.135,.113);
  });
  inGroup(elbow,()=>{
    ball(0,0,0,.077,.079,.076,dress);
    beam(0,0,0,0,.291,0,.057,skin);
    post(0,.111,0,.071,.172,dress);
    hoop(0,.228,0,.065,gold,true);
    ball(0,.33,0,.074,.099,.059,skin);
    ball(-.055,.329,.019,.041,.054,.035,skin,0,0,.54);
  });
  function pose(v,served,dt,still){
    const t=v?.wave||0;
    if(v&&t)v.wave=still?0:Math.max(0,t-dt*.69);
    const wave=still?0:Math.min(ease(5*t),ease(5*(1-t)));
    const tilt=served?-.112:.042;
    head.rotation.y=v?-.176:.061;
    head.rotation.x=v?-.094:served?.147:.044;
    head.rotation.z=tilt+wave*.067;
    elbow.rotation.z=-.27+wave*(.17+.35*Math.sin(t*6*pi));
    elbow.rotation.x=(1-wave)*1.57+.17;
  }
  pose(null,false,0,true);
  return {head,elbow,pose};
}
