import {moments,advanceRoutine} from './routine.mjs';
import {windows} from './gallery-plan.mjs';
import {followCamera,nearDoors} from './clearance.mjs';
import {houseLifecycle} from './house-lifecycle.mjs';
import {cinemaPose} from './lantern-theatre.mjs';
import {slateClick} from './creative.mjs';
import {talksPose} from './girly-talks.mjs';
import {indoorWeather} from './grotto-plan.mjs';
import {constellationCamera} from './constellation-lamp.mjs';
import {musicPins} from './passage-panel.mjs';
import {petalMask} from './petals.mjs';
import {pantryCamera} from './pantry.mjs';
import {breakfastCamera} from './kitchen.mjs';
import {studyCamera} from './school-tools.mjs';
import {pavilionPages,swingCamera} from './pavilion.mjs';
import {tables} from './placement.mjs';
import {examine,tableCamera,positionTray} from './serving-panel.mjs';
import {daylight,timeForPreview,clockPages} from './clock-plan.mjs';
import {nightView,showPages} from './lantern-show.mjs';
import {sunHour} from './sundial-plan.mjs';
import {tileAt} from './roof-plan.mjs';
import {roofPages} from './roof-panel.mjs';
import {roofCamera} from './roof-view.mjs';
import {makePlan,createWalker,clamp,spots,rise} from './layout.mjs';
import {estate} from './estate.mjs?rev=3';
import {memories,readSave,near,elevator} from './journey.mjs';
import {companion} from './kitten.mjs';
import {soundscape} from './soundscape.mjs';
import {forecast} from './weather-plan.mjs';
import {journal} from './journal.mjs?rev=3';

// Both the direct hall URL and the garden use this controller. In the valley
// the caller owns the renderer, clock, input state, avatar and animation loop.
export function startHouse(link=null,measure=null,trial=null,store=null){
const root=link?.root??document;
const $=id=>root.getElementById(id);
const canvas=$('view'),stick=$('stick');
const T=THREE,pi=Math.PI;
const renderer=link?.renderer??new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
const sample=measure?.(renderer,()=>release(),!!store);
const scene=link?.stage??new T.Scene(),camera=new T.PerspectiveCamera(55,1,.045,190);
const plan=makePlan(!!link),walker=createWalker(plan),p=walker.body;
const saved=readSave('petal-lane.street.v1',store),sky=link?.state.sky??ValleyClock.restore(saved.sky),book=memories(store);
const options=new URLSearchParams(location.search);
let skyChoice=forecast(options.get('weather'));
const condition=()=>skyChoice==='auto'?ValleyClock.condition(sky):skyChoice;
if(options.get('start')!=='court')Object.assign(p,{z:11.64,y:0,pitch:.049});
if(options.get('detail')==='low')book.data.lightEffects=true;
if(['en','ar'].includes(options.get('lang')))book.data.lang=options.get('lang');
let sensitivity=Number.isFinite(saved.sensitivity)?clamp(saved.sensitivity,35,150)/100:.75;
const systemMotion=matchMedia('(prefers-reduced-motion: reduce)');
const reduced={get matches(){return systemMotion.matches||book.data.comfort.still}};
const audio=soundscape(book.data,link?.state??saved);
function enableSound(){
  if((!link||link.state.inHouse)&&ui.step!=='cookbook'&&!ui.editor.roomView?.program?.stopScreen)audio.start();
}
addEventListener('pointerdown',enableSound,true);
addEventListener('keydown',enableSound,true);
const home=estate(scene,plan),car=elevator(p,home);
const actor=new T.Group();scene.add(actor);
const animate=link?.animate??createCharacter(actor),cat=createKitten();
scene.add(cat.root);
cat.root.position.set(spots.guest[1],rise+.04,spots.guest[2]);
cat.root.scale.setScalar(1.24);
const petSave=readSave('petal-lane.companion.v1',store);
let petName=petSave.name;
let adopted=typeof petSave.name==='string'&&!!petSave.name;
if(adopted)cat.dress(petSave.worn);
let friend=companion(p,adopted,plan);
let parkedFriend=null;
const pathRibbon=new T.Group();scene.add(pathRibbon);pathRibbon.visible=false;
const shape=new T.Shape();
shape.moveTo(0,.39);
for(const [x,y] of [[.39,0],[.12,0],[.12,-.36],[-.12,-.36],[-.12,0],[-.39,0]])shape.lineTo(x,y);
const pointShape=new T.ShapeGeometry(shape);
const pointFinish=new T.MeshBasicMaterial({color:0xffdf84});
const outline=new T.Mesh(pointShape,new T.MeshBasicMaterial({color:0x4c203e}));
const mark=new T.Mesh(pointShape,pointFinish);
outline.scale.setScalar(1.24);mark.position.z=.02;
pathRibbon.add(outline,mark);
let guiding=false;
const avatar={style:Wardrobe.restore(saved.style,0,0),gait:0,dash:0,landing:0,turn:0,
  speed:0,stride:0,facing:pi,bike:{},riding:false};
const lamp=new T.PointLight(0xffb166,3.1,4.3,1.6);
lamp.position.set(spots.desk[1]-1.19,1.84,spots.desk[2]-.19);scene.add(lamp);
const ribbon=new T.Group();scene.add(ribbon);
for(const side of [-1,1]){
  const curve=new T.CatmullRomCurve3([[0,0],[2,1.4],[3.6,1.23],[3.42,-.44],[1.96,-.33],[0,0],[1,-1.43],[1.98,-2.65]]
    .map(([x,y])=>new T.Vector3(x*side,y,0)));
  ribbon.add(new T.Mesh(new T.TubeGeometry(curve,58,.068,6,false),new T.MeshBasicMaterial({color:0xffdfa3})));
}
for(const i of [-1,0,1]){
  const star=new T.Mesh(new T.OctahedronGeometry(.42),new T.MeshBasicMaterial({color:0xffffca}));
  star.position.set(i*3.73,Math.abs(i)*.53,0);ribbon.add(star);
}
ribbon.position.set(0,rise*3+6.8,-16.86);

const follow=followCamera();
let eye=false,time=0,open=0,petUntil=0,last=0;
let pad=null,drag=null,horizontal=0,forward=0;
let pan=0,tilt=0,lookSpeed=0;
function stopLooking(){pan=tilt=lookSpeed=0;drag=null}
const pressed=link?.input.keys??new Set();
function release(){
  if(link?.state.inHouse)link.input.reset();
  p.moveYaw=null;p.tapTurn=p.walkRate=0;
  pressed.clear();horizontal=forward=0;stopLooking();pad=null;stick.firstElementChild.style.transform='';
}
let lastTile=-1;
function flash(i){
  home.roofWalk.flash(i);
  book.data.roof.tile=i;
}
const lightHour=()=>sunHour(sky.minute,condition());
const ring=musicPins(link?.state??saved);
const ui=journal(p,book,car,{
  guideKitten(on){
    if(on&&!friend.following&&!parkedFriend){parkedFriend=friend;friend=companion(p,true,plan)}
    if(!on&&parkedFriend){friend=parkedFriend;parkedFriend=null}
  },
  faceRoute(angle){
    stopLooking();p.moveYaw=null;p.tapTurn=p.walkRate=0;
    pan=-angle;
  },
  ribbon(cue,guide){
    if(guiding!==!!cue){
      guiding=!!cue;
      for(const sign of home.rooms.signs)sign.marker.visible=!guiding;
    }
    pathRibbon.visible=false;
    // Use one depth-tested marker at the next walkable point. Raise it
    // above her bow in rear view and keep it below eye level in first person.
    if(!cue?.point||p.flight||Math.abs(cue.angle)>1.05||cue.leg==='terrace')return;
    const dx=cue.point[0]-p.x,dz=cue.point[1]-p.z,d=Math.hypot(dx,dz);
    if(d<1.2)return;
    const t=Math.min(3.3,d-.35)/d;
    const first=avatar.firstPerson;
    pathRibbon.position.set(p.x+dx*t,p.y+(first?1.02:3.02),p.z+dz*t);
    pathRibbon.quaternion.copy(camera.quaternion);
    pathRibbon.rotateZ(-cue.turn*pi/4);
    pathRibbon.scale.setScalar(first?Math.min(.54,t*d*.17):1.04);
    pointFinish.color.set(guide==='ribbon'?0xffb6cf:guide==='kitten'?0x94f2da:0xffdd97);
    pathRibbon.visible=true;
  },
  touchGallery(e,v){
    const key=home.rooms.gallery.hits[v.id].touch(camera,e,v.actions);
    if(key)v.actions[key]();
  },
  audio,originals:trial?.originals,get systemStill(){return systemMotion.matches},
  touchArch:e=>home.rooms.arch.touch(camera,e,p),
  host:home.rooms.host,touchBell:e=>home.rooms.host.hits.touch(camera,e,{ring:true}),
  get hour(){return lightHour()},
  get forecast(){return skyChoice},
  set forecast(value){skyChoice=forecast(value)},
  get powder(){return condition()==='snow'&&!book.data.awning&&!home.rooms.pavilion.brushed},
  brush:home.rooms.pavilion.brush,
  get rain(){return condition()==='rain'},
  clap:slateClick(link?.state??saved),
  clipSpacing:()=>home.rooms.creative.loft.spacing(camera),
  touchRoom:(e,a,id)=>(id==='vanity'||id==='alcove'?home.rooms.decor.hits:id==='gate'?home.rooms.gate.hits:id==='nursery'?home.rooms.nursery.hits:home.rooms.festive.hits[id]??home.rooms.outings.hits[id]??home.rooms.creative.hits[id]??home.rooms.winter.taps).touch(camera,e,a),
  get cloudy(){return indoorWeather(condition())},
  touchMap:(e,v)=>home.rooms.directory.touch(camera,e,v),
  touchGlass:e=>home.rooms.grotto.touch(camera,e),
  touchSky:e=>home.rooms.projector.touch(camera,e),
  ring,bell:()=>ring(0),
  touchPassage:(e,step,v)=>home.rooms.passage.touch(camera,e,step,v),
  touchSalon:(e,v)=>home.rooms.salon.touch(camera,e,v),
  touchMail:(e,v)=>home.rooms.post.touch(camera,e,v),
  touchChair:e=>home.roofWalk.clock.touchChair(camera,e,book.data.roof.clock,book.data.ball),
  touchClock:e=>home.roofWalk.clock.touch(camera,e,book.data.roof.clock),
  touchDial(e,view){
    if(view.open||lightHour()===null&&!view.model)return false;
    const hit=home.roofWalk.dial.hit(camera,e);
    if(hit===null)return false;
    book.data.roof.dial.marker=hit;
    return true;
  },
  stop:release,get friend(){return friend},get adopted(){return adopted},get petName(){return petName||'Coco'},pet(){petUntil=time+4},
  push:home.rooms.pavilion.push,get reduced(){return reduced.matches},
  read:(e,r)=>home.rooms.library.touch(camera,e,r,book.data),
  flash,positionTray:(draft,e)=>positionTray(camera,scene.position,draft,e),
},plan,root);
function toggle(){
  if(car.active||ui.step)return;
  eye=!eye;p.moveYaw=null;p.tapTurn=p.walkRate=0;follow.reset();
  $('eyes').setAttribute('aria-pressed',eye);
}
$('eyes').onclick=toggle;
function recenter(){
  if(car.active||ui.step)return;
  stopLooking();
  // Walking already faces the camera forward. Reset only the vertical look.
  if(reduced.matches)p.pitch=.04;
  else tilt=.04-p.pitch;
}
$('center').onclick=recenter;
$('center').setAttribute('aria-keyshortcuts','F');
$('eyes').setAttribute('aria-keyshortcuts','C');
const keys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight',
  'KeyQ','KeyR','KeyE','KeyC','KeyF','KeyH','KeyM','ShiftLeft','ShiftRight','PageUp','PageDown'];
addEventListener('keydown',e=>{
  if(life.blocked()||sample?.open||trial?.paused||link&&!link.state.inHouse)return;
  if(e.altKey||e.ctrlKey||e.metaKey||ui.step||car.active||!keys.includes(e.code))return;
  e.preventDefault();
  if(!eye&&!e.repeat)Valley.turnKey(p,e.code);
  if(!e.repeat&&e.code==='KeyE')ui.interact();
  else if(!e.repeat&&e.code==='KeyM')ui.map();
  else if(!e.repeat&&e.code==='KeyH')$('talkHost').click();
  else if(!e.repeat&&e.code==='KeyC')toggle();
  else if(!e.repeat&&e.code==='KeyF')recenter();
  else pressed.add(e.code);
});
addEventListener('keyup',e=>pressed.delete(e.code));
addEventListener('blur',release);
const life=houseLifecycle({
  canvas:renderer.domElement,root,active:()=>!link||link.state.inHouse,
  reset(){if(!link||link.state.inHouse)release();last=0},
  pause(){ui.editor.roomView?.program?.stopScreen?.();audio.pause();if(!link)renderer.setAnimationLoop(null)},
  resume(){if(!link)renderer.setAnimationLoop(now=>draw(now))},
  redraw(){
    home.rooms.creative.loft.invalidate();home.rooms.salon.invalidate();
    viewWidth=0;renderer.shadowMap.needsUpdate=true;
  },
});
function movePad(e){
  if(e.pointerId!==pad)return;
  const rect=stick.getBoundingClientRect(),r=rect.width*.32;
  const x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2;
  const length=Math.max(r,Math.hypot(x,y));
  horizontal=x/length;forward=-y/length;
  stick.firstElementChild.style.transform='translate('+horizontal*r+'px,'+(-forward*r)+'px)';
}
stick.onpointerdown=e=>{
  if(pad!==null||car.active||ui.step)return;
  pad=e.pointerId;stick.setPointerCapture(pad);movePad(e);
};
stick.onpointermove=movePad;
stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=e=>{
  if(pad===e.pointerId){horizontal=forward=0;pad=null;stick.firstElementChild.style.transform=''}
};
canvas.onpointerdown=e=>{
  if(drag||ui.step||car.active)return;
  canvas.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0};
};
canvas.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const x=e.clientX-drag.x,y=e.clientY-drag.y;
  drag.moved+=Math.hypot(x,y);drag.x=e.clientX;drag.y=e.clientY;
  pan-=x*.0054*sensitivity;
  tilt=clamp(p.pitch+tilt-y*.0042*sensitivity,-.87,.97)-p.pitch;
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
canvas.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return;
  const id=near(p);
  if(p.floor===3&&drag.moved<9&&p.z>=19.6){
    const ray=new T.Raycaster();
    ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},camera);
    const hit=ray.intersectObjects(home.roofWalk.keys,false)[0];
    if(hit&&hit.distance<12){
      flash(home.roofWalk.keys.indexOf(hit.object));book.save();drag=null;return;
    }
  }
  if(id&&drag.moved<9&&spots[id]){
    const [f,x,z]=spots[id];
    const center=new T.Vector3(x,f*rise+(id==='guest'?.54:1.3),z).add(scene.position).project(camera);
    const dx=(center.x+1)*innerWidth/2-e.clientX,dy=(1-center.y)*innerHeight/2-e.clientY;
    if(center.z<1&&Math.hypot(dx,dy)<Math.max(86,innerHeight*.22))ui.interact();
  }
  drag=null;
};
function move(dt) {
  const previousYaw=p.yaw;
  const key=(...codes)=>Number(codes.some(code=>pressed.has(code)));
  const turn=key('KeyQ')-key('KeyR'),look=key('PageUp')-key('PageDown');
  if(turn||look){
    pan+=turn*dt*2.35*sensitivity;
    tilt=clamp(p.pitch+tilt+look*dt,-.87,.97)-p.pitch;
  }
  // A short acceleration ramp lets the camera pull clear of a nearby
  // post before a large swipe, key turn or recenter reaches full speed.
  if(pan||tilt){
    lookSpeed=Math.min(4.2,lookSpeed+42*dt);
    const amount=Math.min(1-Math.exp(-40*dt),lookSpeed*dt/Math.max(Math.abs(pan),2*Math.abs(tilt)));
    p.yaw+=pan*amount;p.pitch+=tilt*amount;
    pan*=1-amount;tilt*=1-amount;
  }
  if(Math.abs(pan)+Math.abs(tilt)<.0001){
    p.yaw+=pan;p.pitch+=tilt;
    pan=tilt=lookSpeed=0;
  }
  // Keep touch sensitivity and the held direction continuous at the arch.
  const motion=link?.input.motion();
  const right=motion?.right??(horizontal+key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'));
  const up=motion?.forward??(forward+key('KeyW','ArrowUp')-key('KeyS','ArrowDown'));
  const stickHeld=motion?.stick??!!(horizontal||forward);
  if(p.moveYaw!=null)p.moveYaw+=p.yaw-previousYaw;
  const direction=eye?Valley.direction(p.yaw,right,up):Valley.walkDirection(p,right,up,dt,stickHeld);
  const strength=Math.hypot(right,up);
  const speed=strength<.04?0:.92*(key('ShiftLeft','ShiftRight')?6.6:3.35)/Math.max(1,strength);
  const dx=dt*speed*direction.x,dz=dt*speed*direction.z;
  const x=p.x,z=p.z;
  const count=Math.ceil(Math.hypot(dx,dz)/.052);
  for(let i=0;i<count;i++)walker.travel(dx/count,dz/count,open);
  const distance=Math.min(Math.hypot(dx,dz),Math.hypot(p.x-x,p.z-z));
  const {damp,smoothstep}=T.MathUtils;
  avatar.speed=damp(avatar.speed,distance/dt,15,dt);
  avatar.gait=damp(avatar.gait,smoothstep(avatar.speed/.92,0,2.4),16,dt);
  avatar.dash=damp(avatar.dash,smoothstep(avatar.speed/.92,3.3,6.4),10,dt);
  avatar.stride+=distance*pi/(.79+.55*avatar.dash);
  audio.step(p,distance,avatar.dash);
}
const walkingFov=aspect=>aspect<.85?77:aspect<1.3?65:60;
function walkingLens(lens=camera){
  if(lens.view?.enabled)lens.clearViewOffset();
  lens.zoom=1; lens.rotation.order='YXZ';
  lens.aspect=innerWidth/innerHeight;
  lens.fov=walkingFov(lens.aspect);
  lens.updateProjectionMatrix();
}
function walkView(lens,controller,dt,eyes,still){
  const pose=controller.sample(p,walker.boom,open,dt,eyes,still,car.boarding);
  if(lens===camera)avatar.cameraVisibility=pose.visibility;
  lens.position.set(pose.x,pose.y,pose.z);
  lens.rotation.set(pose.pitch,p.yaw,0,'YXZ');
  return pose.fp;
}
function resize(){
  walkingLens();
  if(link)return;
  const light=book.data.lightEffects;
  renderer.setPixelRatio(Math.min(devicePixelRatio,light?1:1.65,Math.sqrt((light?820000:1920000)/(innerWidth*innerHeight))));
  renderer.setSize(innerWidth,innerHeight,false);
}
// Resize and render on the same frame. Updating the WebGL drawing buffer
// between frames clears it, particularly during a phone rotation.
let lastQuality,viewWidth=0,viewHeight=0,pixelRatio=0,lastPage=null;
let frameBounds,lastProjection;
function indoorSky(){
  return (ui.step==='sight'||ui.step==='skyview')&&
    (ui.editor.indoor||indoorWeather(condition()));
}
function view(dt) {
  // A close-up may change the projection and view offset, even after the
  // phone rotates. Restore the walking lens for every exit and page change.
  if(lastPage!==ui.step){
    lastPage=ui.step;
    walkingLens();
  }
  if(ui.step==='seasons'){home.rooms.season.focus(camera,$('card'));return true}
  if(ui.step==='service'){home.rooms.arch.focus(camera,$('card'),p);return true}
  if(ui.step==='maryam'){home.rooms.host.focus(camera,$('card'),ui.editor.host.note);return true}
  if(ui.editor.gallery){home.rooms.gallery.focus(camera,$('card'),ui.editor.gallery);return true}
  if(ui.editor.directory){home.rooms.directory.focus(camera,$('card'),ui.editor.directory);return true}
  if(ui.editor.roomView?.decor){home.rooms.decor.focus(camera,$('card'),ui.editor.roomView);return true}
  if(ui.editor.roomView?.gate){home.rooms.gate.focus(camera,$('card'),ui.editor.roomView);return true}
  if(ui.editor.roomView?.nursery){home.rooms.nursery.focus(camera,$('card'),ui.editor.roomView);return true}
  if(ui.editor.roomView?.festive)return home.rooms.festive.focus(camera,$('card'),ui.step,ui.editor.roomView);
  if(ui.editor.roomView?.outing){
    return home.rooms.outings.focus(camera,$('card'),ui.step,ui.editor.roomView);
  }
  if(ui.editor.roomView?.creative){
    home.rooms.creative.focus(camera,$('card'),ui.step,ui.editor.roomView,book.data);
    return ui.step!=='talks'||!ui.editor.roomView.seated||!!ui.editor.roomView.detail;
  }
  if(ui.editor.roomView){
    home.rooms.winter.focus(camera,$('card'),ui.step,ui.editor.roomView);return true;
  }
  if(ui.step==='grotto'||ui.step==='glassStar'){
    home.rooms.grotto.focus(camera,$('card'),ui.step==='glassStar');return true;
  }
  if(['kittenSky','socket','ceiling'].includes(ui.step)||indoorSky()){
    home.rooms.projector.focus(camera,$('card'),ui.step);return true;
  }
  if(ui.editor.passage){
    home.rooms.passage.focus(camera,$('card'),ui.step);return true;
  }
  if(ui.editor.salon){
    home.rooms.salon.focus(camera,$('card'),ui.step,ui.editor.salon,p);return true;
  }
  if(ui.step==='post'||ui.step==='mailbox'){
    home.rooms.post.focus(camera,$('card'),ui.step,ui.editor.mail);return true;
  }
  if(ui.step==='archive'){
    home.rooms.archive.focus(camera,$('card'),ui.editor.archive);return true;
  }
  if(ui.step==='fountain'){
    home.rooms.court.focus(camera,$('card'),ui.editor.court.detail);return true;
  }
  if(ui.step==='library'){
    home.rooms.library.focus(camera,$('card'));return true;
  }
  if(ui.step==='pantry'){
    pantryCamera(camera,$('card'),ui.editor.detail);return true;
  }
  if(ui.step==='breakfast'){
    breakfastCamera(camera,$('card'),ui.editor.batch);return true;
  }
  if(ui.step==='tools'){
    studyCamera(camera,$('card'),ui.editor.detail);return true;
  }
  if(ui.step==='inspect'){
    examine(camera,$('card'),book.data.items[ui.editor.piece],ui.editor.orbit);return true;
  }
  if(pavilionPages.includes(ui.step)){
    frameBounds=swingCamera(camera,$('card'),ui.step,ui.editor);return ui.step!=='sit';
  }
  if(Object.hasOwn(tables,ui.step)){
    tableCamera(camera,ui.step,$('card'));return true;
  }
  if(ui.step==='rose'||roofPages.includes(ui.step)){
    roofCamera(camera,ui.step,$('card'),ui.editor);return true;
  }
  if(ui.step==='constellation'){constellationCamera(camera,$('card'));return true}
  if(camera.view?.enabled)walkingLens();
  if(ui.step==='bed'||ui.step==='routine'){
    const [,x,z]=spots.bed;
    const portrait=innerWidth<=620&&innerHeight>480;
    camera.position.set(x+.77,2*rise+2.47,z+7.1);
    camera.lookAt(x+(portrait?0:Math.min(3.3,camera.aspect*2.26)),2*rise+(portrait?.44:1.91),z);
    return true;
  }
  if(['school','pack','won'].includes(ui.step)){
    camera.position.set(-14.52,rise+2.22,5.19);
    camera.lookAt(-14.6+(innerWidth>620||innerHeight<=480?Math.min(1.37,1.15*camera.aspect):0),
      rise+(innerWidth<=620&&innerHeight>480?.22:1.56),2);
    return true;
  }
  return walkView(camera,follow,dt,eye,reduced.matches);
}
function draw(now,frameTime) {
  if(life.blocked())return;
  const projection=ui.editor.roomView?.program?.projection;
  const needsResize=lastQuality!==book.data.lightEffects||viewWidth!==innerWidth||viewHeight!==innerHeight||pixelRatio!==devicePixelRatio;
  // Paint the auditorium once when the film starts and again on rotation.
  // The browser plays the film without running the whole house behind it.
  if(ui.step==='cookbook'||(projection&&projection===lastProjection&&!needsResize)||sample?.open||trial?.paused){
    sample?.pause();
    // Keep the valley and WebGL scene still behind the full-screen book.
    last=0;return;
  }
  if(needsResize){
    if(!innerWidth||!innerHeight)return;
    lastQuality=book.data.lightEffects;
    viewWidth=innerWidth;viewHeight=innerHeight;pixelRatio=devicePixelRatio;
    resize();
  }
  lastProjection=projection;
  const dt=frameTime??(last?clamp((now-last)/1000,.001,.086):.016);last=now;
  if(ui.step||car.active)stopLooking();
  if(!ui.step) {
    time+=dt;if(!document.hidden)ValleyClock.advance(sky,dt);
    if(car.active){p.moveYaw=null;car.tick(dt)}
    else if(dt>0)move(dt);
    // Use one heading for both the back of the model and the camera arm,
    // including the frame when the player stops or leaves the lift.
    avatar.facing=p.yaw+pi;
  }
  const doorTarget=Number(nearDoors(p));
  plan.open=open=reduced.matches?doorTarget:T.MathUtils.damp(open,doorTarget,8,dt);
  const state=book.data;
  const hall=ui.step==='hallPreview';
  const routine=ui.editor.routine;
  if(routine&&!document.hidden&&advanceRoutine(routine,dt,reduced.matches))ui.refresh();
  const previewHour=hall?timeForPreview(ui.step,state.roof.clock,sky):routine?.replaying?moments[routine.slot].minute:null;
  const day=nightView(ui.step)?0:daylight(previewHour??sky.minute);
  // Borrow the hall's visibility and light without moving the visitor or pet.
  const viewer=hall||ui.editor.directory?{x:0,y:0,z:12,floor:0}:p;
  const tile=p.floor===3?tileAt(p.x,p.z):-1;
  if(tile!==lastTile&&tile!==-1){flash(tile);book.save()}
  lastTile=tile;
  home.roofWalk.dial.update(state.roof.dial,lightHour(),ui.step==='sundial'?ui.editor.dial:null,dt,reduced.matches);
  const playback=showPages.includes(ui.step)?ui.editor.lights:null;
  if(playback&&playback.still!==reduced.matches)ui.refresh();
  home.roofWalk.update(viewer,state,dt,day,reduced.matches,nightView(ui.step),playback);
  lamp.intensity=state.lamp?3.4:0;
  home.rooms.bulbs[0].material.color.set(state.lamp?0xffde89:0xb97a6e);
  if(home.rooms.library.update(dt,ui.step==='library'?ui.editor.reader:null,state,reduced.matches))ui.map();
  if(home.rooms.salon.update(dt,state,ui.step,ui.editor.salon,reduced.matches,p))ui.refresh();
  home.rooms.post.update(dt,state,ui.step,ui.editor.mail,reduced.matches);
  home.rooms.pantry.update(dt,ui.step==='pantry'?ui.editor:null,state.pantry,reduced.matches);
  audio.update(p,open,home.rooms.pantry.windows[0].sash.rotation.y,condition());
  const studying=ui.step==='tools';
  home.rooms.study.update(state.study,dt,studying&&ui.editor.drawer,studying,reduced.matches);
  home.rooms.bedding(state.bedding,state.grotto.dim,windows.indexOf(state.welcome?.window));
  if(home.rooms.gallery.update(state,ui.editor.gallery,dt,reduced.matches))ui.refresh();
  home.rooms.grotto.update(state.grotto,dt,reduced.matches,viewer.y<0&&viewer.z<17.2);
  home.rooms.projector.update(state,p,ui.step,indoorSky());
  home.rooms.constellation.update(state);
  const roomView=ui.editor.roomView;
  home.rooms.decor.update(state,roomView?.decor?roomView:null,dt,reduced.matches);
  if(home.rooms.outings.update(state,viewer,roomView?.outing?roomView:null,ui.step,dt,reduced.matches))ui.refresh();
  if(home.rooms.creative.update(renderer,state,viewer,roomView,ui.step,dt,reduced.matches)){ui.save();ui.refresh()}
  if(home.rooms.winter.update(state.winter,roomView?.decor||roomView?.gate||roomView?.nursery||roomView?.festive||roomView?.creative||roomView?.outing?null:roomView,dt,reduced.matches,condition()==='rain',day,viewer))ui.refresh();
  if(home.rooms.archive.update(dt,ui.step==='archive'?ui.editor.archive:null,state,reduced.matches))ui.refresh();
  const fountain=ui.step==='fountain'?ui.editor.court:null;
  if(home.rooms.court.update(state,dt,fountain,reduced.matches,p,time,state.lightEffects))ui.refresh();
  home.update(viewer,reduced.matches?0:time,open,petalMask(state),day,ui.step==='rose'?(ui.editor.petal??0):-1,previewHour,nightView(ui.step)?1290:sky.minute,condition(),state.lightEffects);
  const charm=home.rooms.charm;
  charm.visible=!!state.charm;
  if(state.charm==='held')charm.position.set(p.x+.42*Math.cos(avatar.facing),p.y+.94,p.z-.42*Math.sin(avatar.facing));
  else if(state.charm==='roof')charm.position.set(.3,3*rise+1.15,-7.47);
  else charm.position.set(-6,2*rise+1.4,9.3);
  ribbon.visible=state.bow&&ui.step!=='sight'&&!indoorSky()&&ui.step!=='kittenSky';
  p.withKitten=friend.following;
  if(home.rooms.directory.update(dt,state,ui.editor.directory,reduced.matches,ui))ui.refresh();
  home.rooms.gate.update(state.gate,roomView?.gate?roomView:null,dt,reduced.matches);
  const cot=home.rooms.nursery;
  const bedside=roomView?.nursery?roomView:null;
  cot.update(state.nursery,bedside,dt,reduced.matches,friend.visiting);
  const toBed=!!bedside?.invite&&cot.open;
  const {at,pace,phase,yaw,nap}=friend.tick(!ui.step||toBed||friend.visiting?dt:0,car.active,toBed,reduced.matches);
  if(bedside&&!!nap!==!!bedside.arrived){bedside.arrived=!!nap;ui.refresh()}
  if(home.rooms.passage.update(dt,state,p,at,ui.editor.passage,reduced.matches))ui.refresh();
  cat.root.visible=Math.abs(p.y-at.y)<5&&Math.hypot(p.x-at.x,p.z-at.z)<21;
  if(cat.root.visible){
    cat.root.position.set(at.x,at.y+.04,at.z);cat.root.rotation.y=yaw;
    cat.pose(time,phase,pace,nap?'nap':time<petUntil?'pet':'',1-pace,{hello:time<petUntil?1:0},reduced.matches&&nap?undefined:dt);
  }
  const batch=ui.breakfast(document.hidden?0:dt,reduced.matches);
  home.rooms.festive.update(state,p,at,roomView?.festive?roomView:null,dt,reduced.matches,avatar);
  home.rooms.arch.update(ui.step,dt,reduced.matches);
  if(home.rooms.season.update(state.season,ui.editor.season,dt,reduced.matches,state.lightEffects))ui.refresh();
  home.rooms.host.update(p,sky.minute,time,dt,reduced.matches,ui.step,ui.editor);
  avatar.cameraVisibility=1;
  const firstPerson=view(dt);
  $('hud').classList.toggle('reading',!!ui.step);
  Object.assign(avatar,{x:p.x,y:p.y,z:p.z,ground:p.y,time,firstPerson});
  home.rooms.service.update(state.items,p,avatar,camera,ui.step,ui.draft,state.dish,batch,state.pantry.linen,car.active);
  home.rooms.post.carry(p,avatar,camera,ui.step,state.post);
  home.rooms.projector.carry(state.grotto,p,avatar,camera,ui.step);
  const seated=ui.step==='sit',inChair=ui.step==='talks'&&roomView.seated&&!roomView.detail;
  home.rooms.outings.carry(state,p,avatar,camera,ui.step);
  const inTheatre=ui.step==='theatre'&&roomView.sitting&&roomView.view!=='screen';
  const dancer=ui.step==='waltz'&&home.rooms.festive.ball.pose(avatar,roomView);
  const pose=dancer|| (inTheatre?cinemaPose(avatar):inChair?talksPose(avatar):seated?{...avatar}:avatar);
  home.rooms.pavilion.update(dt,state.awning,ui.editor.turn,seated,reduced.matches,pose,condition()==='snow');
  home.rooms.weather.update({p:viewer,at:friend.following?at:null,weather:condition(),dt,
    reduced:reduced.matches,light:state.lightEffects,open:state.awning,seated});
  home.rooms.salon.reflect({renderer,scene,camera,animate,pose,p,step:ui.step,v:ui.editor.salon,dt,reduced:reduced.matches,light:state.lightEffects});
  animate(pose);
  if(ui.editor.gallery)cat.root.visible=false;
  if(link&&(dancer||inChair||inTheatre||seated))avatar.seated=false;
  if(ui.step==='seasons'||ui.step==='service'||ui.step==='maryam'||ui.editor.directory||(ui.editor.roomView&&!bedside)||ui.editor.passage||ui.editor.salon||clockPages.includes(ui.step)||['grotto','glassStar','kittenSky','socket','ceiling','sundial','rose','post','mailbox','archive','fountain','library','pantry','postcard','print'].includes(ui.step))cat.root.visible=false;
  // The outdoor character casts a long directional decal at valley height.
  // Leave the small contact shadow on the actual landing.
  for(const o of actor.children)if(o.isMesh&&o.position.y===.06)o.visible=false;
  ui.update();
  if(link){
    camera.position.add(scene.position);
    link.render(camera,viewer,ui.step,dt,previewHour,state.lightEffects,home.rooms.weather.covered,skyChoice);
  }else renderer.render(scene,camera);
  sample?.frame(state.lightEffects,reduced.matches,condition(),eye);
  if(ui.step==='postcard'||ui.step==='print')ui.capture(renderer.domElement,frameBounds);
  trial?.frame();
}
if(link){
  // Initialise the visible window, mirror, nursery kitten and saved artwork
  // during estate setup. The first step through Rose Walk must only animate
  // existing models, even for a first visit with no saved guest.
  const state=book.data;
  home.rooms.nursery.update(state.nursery,null,0,true,false);
  home.rooms.decor.update(state,null,0,true);
  home.rooms.salon.update(0,state,'',null,true,p);
  home.rooms.library.update(0,null,state,true);
  home.rooms.post.update(0,state,'',null,true);
  home.rooms.gallery.update(state,null,0,true);
  spots.garden=[0,0,35.9];
  $('hud').hidden=false;
  cat.root.visible=false;
  return {
    p,draw,
    gateView(guest,dt,eyes,aspect){
      return {...follow.sample(guest,walker.boom,open,dt,eyes,reduced.matches),fov:walkingFov(aspect)};
    },
    enter(s,pet,parked){
      time=s.time;eye=s.firstPerson;stopLooking();
      sensitivity=s.sensitivity/100;
      Object.assign(avatar,{style:s.style,facing:s.facing,gait:s.gait,stride:s.stride,speed:s.speed});
      if(pet.name){
        adopted=true;petName=pet.name;cat.dress(pet.worn);
        parkedFriend=null;
        friend=companion(p,true,plan);
      }
      $('eyes').setAttribute('aria-pressed',eye);
      ui.msg(parked?ui.tr('Bicycle parked by the gate · Walk straight to the hall',
        'الدراجة بجانب البوابة · اتجهي للأمام إلى البهو'):ui.tr('Grand Hall ahead · Ramp on the left',
        'البهو أمامك · المنحدر على اليسار'),4200,true);
    },
    exit(s){
      ui.exit();
      pathRibbon.visible=guiding=false;
      for(const sign of home.rooms.signs)sign.marker.visible=true;
      audio.pause();skyChoice='auto';home.rooms.weather.paws.trail.clear();
      stopLooking();cat.root.visible=false;
      Object.assign(s,{firstPerson:eye,facing:avatar.facing,stride:avatar.stride,time});
    },
    outside(t,day,z=38,distant=false){
      home.rooms.weather.update({p:{x:0,y:-.96,z:38},at:null,weather:condition(),dt:0,reduced:true,light:book.data.lightEffects,open:book.data.awning});
      home.rooms.gate.update(book.data.gate,null,0,true);
      home.rooms.projector.star.visible=false;
      home.rooms.outings.update(book.data,{z:38,y:-.96},null,'',0,true);
      home.rooms.winter.update(book.data.winter,null,0,true,condition()==='rain',day,{z:38});
      home.rooms.court.update(book.data,0,null,reduced.matches,null,t,book.data.lightEffects);
      home.update({x:0,y:-.96,z,floor:0},reduced.matches?0:t,0,petalMask(book.data),day,-1,null,sky.minute,condition(),book.data.lightEffects||distant);
      home.rooms.host.root.visible=false;
    },
  };
}
trial?.attach({p,car,book,ui,release});
draw(performance.now());$('loading').hidden=true;$('hud').hidden=false;
if(!trial)ui.help();
if(!life.blocked())renderer.setAnimationLoop(now=>draw(now));
}
