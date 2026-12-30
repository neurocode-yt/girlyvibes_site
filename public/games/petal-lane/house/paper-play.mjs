import {flightPose} from './flight-plan.mjs';
import {flightPins} from './flight-pins.mjs';
import {ease,moveTo} from './room-tools.mjs';
import {ink} from './atelier.mjs';

const {brass,gold,cream,slate,berry,pink,mint}=ink;
const pi=Math.PI,flame=0xffd377;
// A miniature stage slides up behind the apron. Hinged wings flap around
// the shoulders and fold as the swallow settles on the edge of the nest.
export function paperPlay(k,stage,hits){
  const {box,beam,ball,cone,pearl,hoop,group,inGroup,glow,post,bloom}=k;
  const wings=[],flowers=[];
  let scene,bird,beacon,stand,nest,halo;
  inGroup(stage,()=>scene=group(0,0,.255));
  inGroup(scene,()=>{
    box(0,.71,0,6.14,.325,.16,0x1f434b);
    box(0,.869,0,6.16,.045,.17,brass);
    for(let i=-9;i<=9;i++)pearl(i*.321,.725,.093,.033,gold);
    for(let i=0;i<21;i++){
      const x=(i-10)*.283;
      ball(x,.89,0,.27,.159+.064*Math.cos(i),.108,i%2?0x256264:0x28565b);
    }
    stand=group(1.61,.81,-.061);
    inGroup(stand,()=>{
      post(0,.723,0,.324,1.446,slate);
      for(let i=0;i<4;i++)post(0,.385+i*.32,0,.332,.035,brass);
      post(0,1.484,0,.417,.097,brass);
      for(const a of [-1,1]){
        post(.255*a,1.777,0,.032,.58,cream);
        box(a*.147,1.15,.314,.087,.195,.04,flame,0,0,0,'light');
      }
      cone(0,2.298,0,.491,.483,berry);pearl(0,2.535,0,.063,gold);
      beacon=group(0,1.787,.038);
      inGroup(beacon,()=>{
        ball(0,0,0,.174,.228,.129,flame,0,0,0,'light');
        glow(0,0,.089,1.45);
      });
      hits.add(stand,'tower',0,1.79,.106,.485);
    });
    for(let i=0;i<6;i++){
      const plant=group(-1.76+i*.602,.935,.199);
      inGroup(plant,()=>{
        const y=.26+.11*Math.sin(i*1.45);
        beam(0,-.07,0,0,y,0,.019,0x5b9a80);
        for(const a of [-1,1])ball(a*.057,y/2,0,.095,.041,.027,mint,0,0,.58*a);
        bloom(0,y,.02,.14,i%2?cream:pink);
        const bulb=group(0,y,.093);
        inGroup(bulb,()=>{
          pearl(0,0,0,.072,flame,'light');glow(0,0,.022,.875);
        });
        flowers.push(bulb);
        hits.add(plant,'garden',0,y,0,.316);
      });
    }
    nest=group(2.349,1.179,.206);
    inGroup(nest,()=>{
      ball(0,-.144,0,.419,.186,.258,0x955337);
      for(let i=0;i<4;i++)hoop(0,-.177+i*.053,0,.356+i*.025,i%2?brass:0xbe7143,true);
      for(const a of [-1,1])ball(.121*a,-.06,0,.111,.151,.109,cream,0,0,a*.21);
      halo=glow(0,.132,.123,1.33);
    });
    bird=group(0,0,.55);
    inGroup(bird,()=>{
      ball(0,0,0,.302,.176,.155,slate,0,0,.11);
      ball(.05,-.048,.024,.236,.136,.141,cream);
      ball(.221,.104,0,.167,.152,.144,slate);
      for(const dir of [-1,1]){
        pearl(.279,.128,.123*dir,.043,0x291831);
        pearl(.287,.14,.156*dir,.014,cream,'light');
        beam(-.198,0,0,-.514,-.076,.159*dir,.052,slate);
        const wing=group(-.018,.071,.084*dir);
        inGroup(wing,()=>{
          for(let i=0;i<4;i++){
            ball(-.032-.068*i,.188+.016*i,0,.079,.216-.012*i,.035,i%2?0x4f4785:0x7065ab,0,0,.415+i*.079);
          }
        });
        wings.push(wing);
      }
      ball(.4,.085,0,.096,.04,.054,gold);
      ball(.217,.008,0,.057,.05,.135,berry);
    });
  });
  const pins=flightPins(k,scene,hits);
  let lift=0;
  scene.visible=false;
  function update(v,dt,still){
    pins.update(v);
    const active=!!v&&v.page!=='bill';
    if(!active&&!lift)return;
    lift=moveTo(lift,+active,still||!v?1:dt*2.4);
    scene.visible=lift>0;
    // Keep the bottom edge on the stage as the backdrop unfolds.
    scene.scale.y=Math.max(.001,ease(lift));
    scene.position.y=.548*(1-scene.scale.y);
    if(!active)return;
    bird.visible=v.page!=='direct';
    bird.rotation.y=0;
    if(v.page==='direct'){
      halo.visible=false;beacon.scale.setScalar(.415);
      for(const bulb of flowers)bulb.scale.setScalar(.58);
      return;
    }
    if(v.page==='run'||v.page==='finale'){
      const {x,y,facing,bank,beat,rest}=flightPose(v);
      bird.position.set(x,y,.55);
      bird.rotation.order='YXZ';bird.rotation.y=facing<0?pi:0;
      bird.rotation.z=bank;
      wings.forEach((wing,i)=>{
        wing.rotation.x=(i?1:-1)*(.96+.78*(still?0:beat))*(1-rest);
        wing.rotation.z=rest*1.369;
      });
      halo.visible=rest>0;halo.scale.setScalar(rest);
      beacon.scale.setScalar(.42+.76*ease(1-Math.abs(x-1.58)));
      flowers.forEach((bulb,i)=>bulb.scale.setScalar(.21+.88*ease(1-Math.abs(x+1.76-i*.602))));
      return;
    }
    const intro=v.page==='flight',waiting=v.page==='choose';
    const u=ease(intro?v.t/4:1),t=intro||waiting?0:ease(v.t/5);
    const top=v.route==='tower',land=ease((t-.77)/.23);
    const x=-2.36+1.42*u+3.29*t;
    const y=2.19+u*.08+.86*Math.sin(pi*u)-.899*t+(top?1.38:-.124)*Math.sin(t*pi);
    const beat=still?0:Math.sin((intro||waiting?v.t:4+v.t)*12)*(1-land);
    bird.position.set(x,y,.55);
    bird.rotation.z=.16*Math.cos(u*pi)*(1-u)+(.06+(top?.25:0)*ease(t*5))*Math.cos(t*pi)*(1-land);
    wings.forEach((wing,i)=>{
      wing.rotation.x=(i?1:-1)*(.96+.78*beat)*(1-land);
      wing.rotation.z=land*1.369;
    });
    const flicker=waiting?.66:0;
    beacon.scale.setScalar(top?1.23:Math.max(.365,flicker));
    flowers.forEach((lamp,i)=>{
      const b=v.route==='garden'?ease((t-.114*i)*5):0;
      lamp.scale.setScalar(.17+flicker+.95*b);
    });
    halo.visible=t>.868;
    halo.scale.setScalar(land);
  }
  return {update,scene,pins,bird,wings,flowers,beacon};
}
