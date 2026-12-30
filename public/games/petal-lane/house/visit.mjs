import {nightView} from './lantern-show.mjs';
import {startHouse} from './main.mjs?guide=2';
import {gateState,parkBike,enterCourt,leaveCourt} from './approach.mjs';
import {roseWalk} from './rose-walk.mjs';

// Reuse the standalone house's controls. Scope them to a shadow root so
// #hud, #view, dialogs, font, language and focus cannot collide with Petal Lane.
async function mountControls(){
  const res=await fetch(new URL('./index.html',import.meta.url),{cache:'no-cache'});
  if(!res.ok)throw new Error('House controls unavailable');
  const doc=new DOMParser().parseFromString(await res.text(),'text/html');
  const host=document.createElement('div');
  host.id='house-controls';host.hidden=true;
  const root=host.attachShadow({mode:'open'});
  const styles=document.createElement('link');
  styles.rel='stylesheet';styles.href=new URL('./house.css?guide=2',import.meta.url);
  const loaded=new Promise((done,fail)=>{styles.onload=done;styles.onerror=fail});
  const shell=document.createElement('section');shell.id='shell';
  const surface=document.createElement('div');surface.id='view';surface.tabIndex=0;
  shell.append(surface,doc.querySelector('#hud'),doc.querySelector('#card'));
  // Keep the valley thumb stick captured when crossing in either direction.
  shell.querySelector('#stick').hidden=true;
  root.append(styles,shell);
  document.body.append(host);
  await loaded;
  return root;
}

// Three.js builds a different shader for every point light count. A lamp
// going out in an upstairs room used to recompile the whole garden at the
// gate. Reserve its slot at zero intensity while it or its floor is hidden.
function reserveLamps(stage){
  const lamps=[];
  stage.traverse(o=>{
    if(o.isPointLight&&o.parent!==stage)lamps.push({source:o,off:new THREE.PointLight(0,0,1)});
  });
  for(const {off} of lamps)stage.add(off);
  return ()=>{
    for(const {source,off} of lamps){
      let node=source;
      while(node!==stage&&node.visible)node=node.parent;
      off.visible=node!==stage;
    }
  };
}

export async function connectGarden({scene,renderer,ui,sky,character,updateCat,updateDetail,street,meadow}){
  const site=Valley.house,s=Town.state,root=await mountControls();
  const stage=new THREE.Group();
  stage.name='Maryam House';
  stage.position.set(site.x,site.y,site.z);
  scene.add(stage);
  const garden=new THREE.Group();scene.add(garden);
  const bike=roseWalk(garden,site);
  const hud=document.getElementById('hud'),stick=document.getElementById('stick');
  const worldActor={};
  function animate(avatar){
    Object.assign(worldActor,avatar);
    worldActor.x+=site.x;worldActor.y+=site.y;
    worldActor.ground+=site.y;worldActor.z+=site.z;
    character(worldActor);
  }
  function render(camera,p,step,dt,previewHour,light,sheltered,skyChoice){
    // The movement stick belongs to the valley, outside the house's shadow
    // root. Give the camera its full viewport while a room sheet is open.
    if(stick.hidden!==!!step)stick.hidden=!!step;
    const preview=nightView(step)||previewHour!==null,custom=skyChoice!=='auto';
    const clock=preview||custom?{...s.sky,minute:preview?(previewHour??1320):s.sky.minute,
      weather:custom?skyChoice:ValleyClock.condition(s.sky)}:s.sky;
    sky.update(clock,camera.position,dt,preview||custom,sheltered?1:0,light);
    // Never infer a cave descent from the castle's world Z coordinate.
    // Dampen the valley haze inside rather than colouring nearby walls pink.
    if(sheltered)scene.fog.density*=.58;
    street.visible=true;
    meadow.update(s.time,camera);
    updateDetail(camera.position);
    syncLamps();
    renderer.render(scene,camera);
  }
  const game=startHouse({root,stage,renderer,animate,render,state:s,input:ui.input});
  const syncLamps=reserveLamps(stage);
  // Both renderers sample the same arm near the arch. Blend by position,
  // so stopping or reversing halfway through the gate doesn't restart a pan.
  const guest={};
  function alignCamera(view,dt){
    s.cameraVisibility=1;
    const dx=Math.max(0,Math.abs(s.x-site.x)-site.halfGate);
    const distance=Math.hypot(dx*2,s.z-site.gate);
    if(distance>=10||s.z<site.gate-1||s.ride||s.swim||s.tower)return;
    const {lerp,smoothstep}=THREE.MathUtils;
    const weight=1-smoothstep(distance,1,10);
    enterCourt(site,s,guest);
    guest.y+=s.y-s.ground;
    const pose=game.gateView(guest,dt,s.firstPerson,view.aspect);
    const v=view.position;
    v.set(lerp(v.x,site.x+pose.x,weight),lerp(v.y,site.y+pose.y,weight),lerp(v.z,site.z+pose.z,weight));
    const r=view.rotation,delta=s.yaw-r.y;
    r.set(lerp(r.x,pose.pitch,weight),r.y+Math.atan2(Math.sin(delta),Math.cos(delta))*weight,
      r.z*(1-weight),'YXZ');
    view.fov=lerp(view.fov,pose.fov,weight);
    view.updateProjectionMatrix();
    s.cameraVisibility=lerp(1,pose.visibility??0,weight);
  }
  function outside(){
    const distance=Math.hypot(s.x-site.x,s.z-site.gate);
    stage.visible=distance<137;
    garden.visible=distance<208;
    if(s.riding)bike.visible=false;
    if(stage.visible){
      game.outside(s.time,1-sky.uniforms.night.value);
      syncLamps();
    }
  }
  function approach(){
    const event=gateState(site,s);
    if(event==='park'){
      parkBike(s);bike.visible=true;ui.bikeIcon();
    }
    if(event!=='enter')return;
    enterCourt(site,s,game.p);
    s.inHouse=true;
    s.looking=false;s.moveYaw=null;
    ui.input.jump=false;
    hud.classList.add('visiting');
    root.host.hidden=false;
    game.enter(s,updateCat.enterHouse(),bike.visible);
    root.getElementById('view').focus({preventScroll:true});
    Town.save();
  }
  function frame(dt){
    game.draw(performance.now(),dt);
    const p=game.p;
    if(p.floor===0&&p.z>37.08){
      leaveCourt(site,p,s);
      game.exit(s);
      s.inHouse=false;root.host.hidden=true;
      hud.classList.remove('visiting');stick.hidden=false;
      ui.viewIcon();ui.bikeIcon();
      Town.save();
    }
  }
  return {outside,approach,frame,alignCamera};
}
