import {stops,arc} from './flight-plan.mjs';
import {ink} from './atelier.mjs';

// A single sheet behind the pins shows the selected route. Only repaint
// after an edit. The shallow offset keeps the ends under their medallions.
function thread(g,reel){
  g.clearRect(0,0,576,288);
  g.save();g.translate(288,375);g.scale(100,-100);
  g.lineJoin=g.lineCap='round';
  for(let i=1;i<reel.length;i++){
    const a=stops[reel[i-1]],b=stops[reel[i]],last=i===reel.length-1;
    const ink=last?'#ffe37e':'#fff4cd';
    g.beginPath();g.moveTo(a.x,a.y);
    for(let j=1;j<=32;j++){
      const q=arc(a,b,j/32);g.lineTo(q.x,q.y);
    }
    g.lineWidth=.055;g.strokeStyle='#4e1b45';g.stroke();
    g.setLineDash([.052,.068]);g.lineWidth=.032;g.strokeStyle=ink;g.stroke();g.setLineDash([]);
    const {x,y,dx,dy}=arc(a,b,.54);
    g.save();g.translate(x,y);g.rotate(Math.atan2(dy,dx));
    g.beginPath();g.moveTo(-.075,.073);g.lineTo(.09,0);g.lineTo(-.075,-.073);g.closePath();
    g.lineWidth=.03;g.strokeStyle='#592343';g.stroke();g.fillStyle=ink;g.fill();g.restore();
  }
  g.restore();
}

// Five brass pins sit in front of the scenery only while arranging a path.
// Their visible centres and the touch targets share the same model space.
export function flightPins(k,stage,hits){
  const pins=stops.map(({x,y},i)=>{
    let g,seal;
    k.inGroup(stage,()=>{
      g=k.group(x,y,1.057);
      k.inGroup(g,()=>{
        k.hoop(0,0,-.012,.224,ink.brass);
        const map=Art.texture(112,112,c=>{
          c.fillStyle='#81334d';c.fillRect(0,0,112,112);
          c.lineWidth=4;c.strokeStyle='#ffdb91';c.beginPath();c.arc(56,56,51,0,Math.PI*2);c.stroke();
          c.fillStyle='#fff3d3';c.textAlign='center';c.font='bold 78px Georgia,serif';c.fillText(i+1,56,82);
        });
        k.mesh(new THREE.CircleGeometry(.221,32),new THREE.MeshBasicMaterial({map}),0,0,0);
        seal=k.group(0,0,-.028);
        k.inGroup(seal,()=>{
          k.hoop(0,0,0,.278,ink.gold);
          for(let j=0;j<8;j++)k.pearl(.277*Math.sin(j*Math.PI/4),.277*Math.cos(j*Math.PI/4),0,.028,ink.gold,'light');
        });
      });
      hits.add(g,'pin'+i,0,0,.01,.386);
    });
    g.visible=false;
    return {g,seal};
  });
  let trail,key='';
  k.inGroup(stage,()=>{
    const mat=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false});
    trail=k.mesh(new THREE.PlaneGeometry(5.76,2.88),mat,0,2.31,1.034);
    trail.visible=false;
  });
  return {pins,trail,update(v){
    if(v?.page!=='direct'&&!pins[0].g.visible)return;
    trail.visible=v?.page==='direct'&&v.reel.length>1;
    if(trail.visible){
      const stamp=v.reel.join('');
      if(key!==stamp){
        const m=trail.material;
        if(!m.map){m.map=Art.texture(576,288,g=>thread(g,v.reel));m.needsUpdate=true}
        else{thread(m.map.image.getContext('2d'),v.reel);m.map.needsUpdate=true}
        key=stamp;
      }
    }
    pins.forEach(({g,seal},i)=>{
      g.visible=v?.page==='direct';
      if(g.visible)seal.visible=v.reel.at(-1)===i;
    });
  }};
}
