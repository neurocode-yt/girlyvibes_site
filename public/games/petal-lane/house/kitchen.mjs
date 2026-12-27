import {ink} from './atelier.mjs';
import {tables} from './placement.mjs';
import {frameCamera} from './pavilion.mjs';

const {gold,brass,cream,white,oak,dark,mint,berry,pink,leaf,lilac}=ink;
const [,x,z]=tables.kitchen;
const tau=2*Math.PI;
const smooth=t=>t*t*(3-2*t);

export function breakfastCamera(camera,card,b){
  if(b.stage==='serve'){
    frameCamera(camera,card,[x+.17,2.46,z+2.66],[x-.12,.9,z+.48],2.34,1.87);
  }else{
    frameCamera(camera,card,[x,1.62,z+2.18],[x,.545,z+1.025],1.83,1.03);
  }
}

export function kitchen(kit,floor,tray,pancakes){
  const {group,inGroup,box,ball,beam,post,hoop,pearl,heart,mesh}=kit;
  const child=(parent,...at)=>{
    let node;
    inGroup(parent,()=>{node=group(...at)});
    return node;
  };
  const island=child(floor,x,0,z),board=child(island,0,.446,.2);
  inGroup(island,()=>{
    // A recessed bay under the existing worktop leaves room for the dial.
    for(const side of [-1,1]){
      box(side*.877,.562,.005,.083,.29,1.03,mint);
      box(side*.807,.414,.005,.06,.049,1.03,brass);
    }
    box(0,.392,.007,1.8,.04,1.04,oak);
    box(0,.559,-.493,1.74,.303,.044,dark);
  });
  inGroup(board,()=>{
    box(0,0,0,1.637,.041,.62,oak);
    for(let i=-5;i<=5;i++){
      box(i*.147,.024,0,.144,.012,.608,[0xf3c98b,0xe7b779,0xefbd85][(i+6)%3]);
    }
    for(const side of [-1,1]){
      box(.815*side,.031,0,.018,.035,.62,brass);
      box(0,.031,side*.305,1.644,.027,.013,brass);
    }
    box(0,-.012,.306,1.64,.085,.032,mint);
    box(0,-.013,.327,.36,.067,.016,dark);
    for(const u of [-.122,.122])beam(u,-.01,.33,u,-.01,.358,.009,gold);
    beam(-.122,-.01,.358,.122,-.01,.358,.012,brass);
    // Porcelain bowls and a little folded linen napkin under the mixing bowl.
    box(0,.032,.026,.44,.008,.379,lilac,0,.16);
    for(let i=0;i<7;i++)box(-.198+i*.06,.037,.18-i*.009,.027,.003,.007,cream);
  });

  const ceramic=new THREE.MeshPhongMaterial({color:0xfff7e6,shininess:48,side:THREE.DoubleSide});
  const curve=[[0,0],[.065,0],[.068,.01],[.087,.025],[.112,.058],[.124,.096],
    [.115,.096],[.104,.063],[.074,.027],[0,.019]];
  const shell=new THREE.LatheGeometry(curve.map(([r,y])=>new THREE.Vector2(r,y)),32);
  function bowl(parent,u,y,v,scale,tint){
    const node=child(parent,u,y,v);
    node.scale.setScalar(scale);
    inGroup(node,()=>{
      mesh(shell,ceramic,0,0,0);
      hoop(0,.096,0,.121,brass,true);
      hoop(0,.069,0,.117,tint,true);
      for(let i=0;i<12;i++){
        const a=tau*i/12;
        pearl(.11*Math.sin(a),.055,.11*Math.cos(a),.007,tint);
      }
    });
    return node;
  }
  function fruit(parent,kind,amount){
    const node=child(parent);
    inGroup(node,()=>{
      for(let i=0;i<amount;i++){
        const a=i*2.4,r=.078*Math.sqrt(i/amount);
        const u=r*Math.cos(a),v=r*Math.sin(a);
        if(kind==='berry'){
          ball(u,.102,v,.019,.018,.02,i%3?0xc33e63:0x51418d);
          pearl(u,.118,v,.006,i%3?pink:0xa399ed);
        }else{
          ball(u,.103,v,.017,.012,.031,0xf68731,0,-a);
          ball(u,.11,v,.013,.01,.025,0xffc259,0,-a);
        }
      }
      ball(.012,.126,.028,.014,.005,.036,leaf,.12,.65);
      ball(-.018,.125,.025,.014,.005,.03,0x86aa55,.16,-.65);
    });
    return node;
  }
  function oats(parent){
    const node=child(parent);
    inGroup(node,()=>{
      for(let i=0;i<25;i++){
        const a=i*2.4,r=.087*Math.sqrt((i+1)/25);
        ball(r*Math.sin(a),.097,r*Math.cos(a),.011,.006,.018,i%2?0xd39a5b:0xf6d49b,.22,a);
      }
    });
    return node;
  }
  const left=bowl(board,-.57,.031,-.108,.91,berry);
  const right=bowl(board,-.346,.031,.126,.95,0xff8249);
  const grain=bowl(board,.364,.031,.132,.86,gold);
  const berries=fruit(left,'berry',14),apricots=fruit(right,'apricot',12),flakes=oats(grain);
  // Use one serving bowl, reparented to the tray after the lift. This also
  // preserves its orientation and scale in the first-person carrying pose.
  const serving=bowl(floor,x,.483,z+1.065,1,mint);
  const yogurt=child(serving);
  inGroup(yogurt,()=>{
    post(0,.079,0,.111,.018,white,'silk');
    for(let i=0;i<4;i++)hoop(0,.089+i*.001,0,.095-i*.02,cream,true);
  });
  const topping=child(serving);
  const red=fruit(topping,'berry',9),orange=fruit(topping,'apricot',9),sprinkle=oats(topping);
  const spoon=child(board,0,.037,.025);
  inGroup(spoon,()=>{
    ball(.06,.09,0,.021,.009,.032,brass,.22,0,.23);
    beam(.068,.097,0,.147,.224,0,.008,gold);
    ball(.141,.212,0,.013,.036,.012,berry,0,0,-.55);
    pearl(.156,.235,0,.012,gold);
  });
  const clock=child(board,.568,.06,-.073);
  clock.rotation.x=-.72;
  inGroup(clock,()=>{
    ball(0,0,0,.132,.132,.059,berry);
    ball(0,0,.041,.117,.117,.025,cream);
    hoop(0,0,.058,.117,brass);
    for(let i=0;i<12;i++){
      const a=i*tau/12;
      pearl(.096*Math.cos(a),.096*Math.sin(a),.062,i%3?.004:.008,dark);
    }
    post(0,.14,0,.024,.023,brass);
  });
  // Tilt the dial up toward the work surface. Raise its foot off the board.
  clock.position.y=.139;
  const hand=child(clock,0,0,.071);
  inGroup(hand,()=>{
    box(0,.038,0,.011,.082,.008,berry);
    pearl(0,0,0,.014,brass);
  });
  const mark=child(board,.585,.046,.156);
  inGroup(mark,()=>heart(0,0,0,.049,berry));
  mark.rotation.x=-Math.PI/2;
  const landing=new THREE.Vector3(),start=new THREE.Vector3();
  function update(b,dish){
    const flying=b?.stage==='serve';
    const plated=!b&&dish!=='pancakes';
    pancakes.visible=!flying&&dish==='pancakes';
    board.position.z=.2+.84*smooth(b?.slide||0);
    berries.visible=b?.fruit!=='berry';apricots.visible=b?.fruit!=='apricot';
    flakes.visible=!b?.oats;
    hand.rotation.z=b?.seconds?tau*b.left/b.seconds:0;
    spoon.visible=!!b&&!['timer','rest','ready','serve'].includes(b.stage);
    spoon.rotation.y=-tau*(b?.angle||0);
    const flavor=b?b.fruit:dish;
    red.visible=flavor==='berry';orange.visible=flavor==='apricot';
    sprinkle.visible=plated||!!b?.oats;
    topping.rotation.y=b?-tau*b.angle:0;
    if(plated){
      if(serving.parent!==tray)tray.add(serving);
      serving.position.set(-.118,.078,0);
      serving.visible=true;
    }else{
      if(serving.parent!==floor)floor.add(serving);
      serving.visible=!!b;
      serving.position.set(x,.483,z+board.position.z+.025);
      if(flying){
        // Clear the front edge vertically before crossing the counter.
        const t=b.flight;
        start.copy(serving.position);
        landing.set(-.118,.078,0).applyQuaternion(tray.quaternion).add(tray.position);
        serving.position.lerp(landing,smooth(Math.max(0,Math.min(1,(t-.32)/.51))));
        const height=t<.36?start.y+(1.37-start.y)*smooth(t/.36):
          1.37+(landing.y-1.37)*smooth(Math.max(0,(t-.8)/.2));
        serving.position.y=height;
      }
    }
  }
  return {update};
}
