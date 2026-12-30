import {themes} from './petals.mjs';
import {lanternX,petalLight} from './lantern-show.mjs';
import {scopeZ} from './roof-plan.mjs';

const T=THREE,pi=Math.PI;
// Project eight separate pieces of enamel onto the actual front hemisphere.
// The shutter runs on the far side of the sphere and never meets this patch.
const radius=4.565,center=2.25;
function surface(x,y){
  const h=center+y;
  return [x,h,Math.sqrt(Math.max(0,radius*radius-x*x-h*h))];
}
function patch(i,flat){
  const geometry=new T.PlaneGeometry(1.48,1.96,12,18),pos=geometry.attributes.position;
  const a=i*pi/4,c=Math.cos(a),s=Math.sin(a);
  for(let v=0;v<pos.count;v++){
    const u=pos.getX(v),h=pos.getY(v)+1.13;
    const x=u*c+h*s,y=h*c-u*s;
    const xyz=flat?[x,0,-y]:surface(x*1.37,y);
    pos.setXYZ(v,...xyz);
  }
  pos.needsUpdate=true;
  return geometry;
}

function petal(g,index,turn){
  g.save();g.clearRect(0,0,160,216);
  g.beginPath();g.moveTo(80,202);
  g.bezierCurveTo(22,142,-19,67,80,12);g.bezierCurveTo(179,67,138,142,80,202);
  const gradient=g.createLinearGradient(0,10,0,202);
  gradient.addColorStop(0,'#ffffff');gradient.addColorStop(.44,'#fff2ef');
  gradient.addColorStop(1,'#926c93');
  g.shadowBlur=15;g.shadowColor='white';g.fillStyle=gradient;g.fill();
  g.strokeStyle='#fffbea';g.lineWidth=5;g.stroke();g.shadowBlur=0;
  g.lineWidth=2;g.strokeStyle='#652f56';g.stroke();
  g.fillStyle='#ffecbd';
  for(let i=0;i<3;i++){
    g.beginPath();g.arc(80,141+i*13,6-i,0,2*pi);g.fill();
  }
  g.translate(80,87);g.rotate(-index*pi/4);
  g.beginPath();g.arc(0,0,33,0,2*pi);g.fillStyle='#fffdee';g.fill();g.stroke();
  // The little stud repeats the direction of the visor above its planter.
  g.save();g.rotate(turn*pi/4);
  g.fillStyle='#56203b';g.beginPath();g.arc(0,-39,4.8,0,2*pi);g.fill();g.restore();
  g.scale(2.16,2.16);g.translate(-12,-12);g.lineCap=g.lineJoin='round';g.lineWidth=2;
  g.strokeStyle='#421835';g.stroke(new Path2D(themes[index][3]));g.restore();
}

export function domeLights(kit,y,halo){
  const {group,mesh,inGroup}=kit;
  const dome=group(0,y+3.12,scopeZ),lawn=group(-12.22,-.894,33.77);
  const leaves=[],sparkles=[];
  for(let i=0;i<8;i++){
    const map=Art.texture(160,216,g=>petal(g,i,0));
    const m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide});
    inGroup(dome,()=>mesh(patch(i,false),m,0,0,0));
    inGroup(lawn,()=>mesh(patch(i,true),m,0,0,0));
    const a=pi*i/4;
    const light=halo(dome,...surface(1.37*Math.sin(a),Math.cos(a)),2.4);
    const glow=halo(lawn,Math.sin(a),.034,-Math.cos(a),1.08);
    leaves.push({m,light,glow,turn:0});
  }
  // Pearl and filigree sit just proud of the glass, with a matching centre
  // on the walkable patch of paving under the balcony.
  const gold=new T.MeshBasicMaterial({color:0xffdb80});
  inGroup(dome,()=>{
    mesh(new T.SphereGeometry(.32,16,10),gold,...surface(0,0));
    for(let i=0;i<8;i++){
      const a=i*pi/4;
      mesh(new T.SphereGeometry(.102,8,6),gold,...surface(.431*Math.cos(a),.355*Math.sin(a)));
    }
  });
  inGroup(lawn,()=>mesh(new T.CircleGeometry(.29,24),gold,0,.005,0,-pi/2));
  // The eight earned petals add a gold crown and two trails of stars.
  // This belongs only to the completed show, never to rehearsal progress.
  const diadem=group(0,y+3.12,scopeZ);
  const gems=[];
  const star=new T.OctahedronGeometry(.13);
  inGroup(diadem,()=>{
    for(let i=-10;i<=10;i++){
      const a=i*.137,r=4.89+(i%2?.03:.22);
      const x=r*Math.sin(a),h=r*Math.cos(a);
      const gem=mesh(star,gold,x,h,.16);
      const glint=halo(diadem,x,h,.22,.784);
      glint.material.color.set(0xffde93);
      gems.push({gem,glint,phase:(i+10)/20});
    }
  });
  const crown=halo(dome,0,center,4.36,1.86);
  crown.material.color.set(0xffdb69);
  const edge=group();
  for(let i=0;i<40;i++){
    const lamp=i%8,j=Math.floor(i/8);
    const fleck=halo(edge,lanternX(lamp),y+.9,29.11,.3);
    sparkles.push({lamp,j,fleck});
  }
  const colors=themes.map(t=>new T.Color(t[2]));
  function update(play,dt,reduced,lamps){
    dome.visible=lawn.visible=edge.visible=!!play;
    diadem.visible=!!play?.complete;
    if(!play)return;
    if(!play.paused&&!reduced)play.elapsed=Math.min(5,play.elapsed+dt);
    const time=play.elapsed;
    for(let i=0;i<8;i++){
      const {color,turn}=play.lamps[i],{m,light,glow}=leaves[i];
      const value=petalLight(time,i,turn,reduced);
      if(leaves[i].turn!==turn){
        petal(m.map.image.getContext('2d'),i,turn);m.map.needsUpdate=true;leaves[i].turn=turn;
      }
      m.color.copy(colors[color]);m.opacity=value;
      light.material.color.copy(m.color);light.material.opacity=.29*value;
      glow.material.color.copy(m.color);glow.material.opacity=.44*value;
      const bulb=lamps[i];
      bulb.halo.scale.setScalar(1.5+1.12*value);
      bulb.halo.material.opacity=.42+.55*value;
      bulb.mat.color.multiplyScalar(.34+.89*value);
    }
    crown.material.opacity=play.complete ? .71 : .28;
    if(play.complete)for(const {gem,glint,phase} of gems){
      const strength=reduced?1:Math.min(1,Math.max(0,(time-3.1-phase)*1.4));
      gem.scale.set(strength,strength*1.76,strength);
      glint.material.opacity=strength*.9;
    }
    // Keep the slower alternative still, without requiring a timed input.
    for(const {lamp,j,fleck} of sparkles){
      const {turn,color}=play.lamps[lamp],angle=turn*pi/4;
      const t=(reduced ? .71 : time)+lamp*.65+j*1.27;
      fleck.position.set(lanternX(lamp)+Math.cos(t+angle)*.23,
        y+1.83+.48*Math.sin(t+j),29.21+.28*Math.cos(t*1.3));
      fleck.material.color.copy(colors[color]);
      fleck.material.opacity=petalLight(time,lamp,turn,reduced)*(.4+.35*Math.cos(t));
    }
  }
  update(null);
  return {update,leaves,dome,lawn,crown};
}
