import {ink} from './atelier.mjs';
import {frameCamera} from './pavilion.mjs';
import {stillLife,composition} from './still-life.mjs';
import {sceneFrame} from './creative-plan.mjs';
import {plaque} from './room-tools.mjs';
const T=THREE,pi=Math.PI;
const {cream,brass,gold,dark,oak,pink,velvet,blush,slate,mint,lilac}=ink;

// Reconstruct a still from the saved set at the selected sample. This small
// isolated WebGL scene never sees the player, HUD, page or device camera.
function projector(k,materials){
  const scene=new T.Scene(),copy=k.group();
  scene.add(copy);
  const models=stillLife(k,copy,materials);
  const fill=new T.HemisphereLight(0xfff1e4,0xffc3d6,1.85);
  const key=new T.DirectionalLight(0xffe4b3,2.17);
  scene.add(fill,key);
  const camera=new T.PerspectiveCamera(48,16/9,.05,20);
  function display(thumb=false){
    let target,stamp='';
    const w=thumb?160:640,h=thumb?90:360;
    const canvas=thumb?document.createElement('canvas'):null;
    if(canvas){canvas.width=w;canvas.height=h;canvas.setAttribute('aria-hidden','true')}
    const surface=new T.MeshBasicMaterial({color:0x403452});
    function paint(renderer,take,frame){
      if(!take){
        if(target){surface.map=null;surface.color.set(0x403452);surface.needsUpdate=true;target.dispose();target=null;stamp=''}
        return;
      }
      const id=[take.scene,take.light,take.track,...take.props,frame].join('/');
      if(stamp===id)return;
      if(!target){
        target=new T.WebGLRenderTarget(w,h,{depthBuffer:true,colorSpace:thumb?T.SRGBColorSpace:T.NoColorSpace});
        surface.map=target.texture;surface.color.set(0xffffff);surface.needsUpdate=true;
      }
      const [pos,to,span]=composition(take,frame);
      camera.position.set(...pos);camera.lookAt(...to);
      const distance=camera.position.distanceTo(new T.Vector3(...to));
      camera.fov=2*Math.atan(span/(2*distance*camera.aspect))*180/pi;
      camera.updateProjectionMatrix();
      key.position.set((take.light-1)*4,3,4);
      models.arrange(take);
      scene.background=new T.Color([0xffced6,0xc2e6da,0x73568e][take.scene]);
      const prior=renderer.getRenderTarget();
      try{
        renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,camera);
        if(canvas){
          // Read only the little virtual set, once per shot when a take changes.
          // WebGL rows run bottom to top. The control uses the same still as the desk.
          const pixels=new Uint8Array(w*h*4),ctx=canvas.getContext('2d'),image=ctx.createImageData(w,h);
          renderer.readRenderTargetPixels(target,0,0,w,h,pixels);
          for(let j=0;j<h;j++)image.data.set(pixels.subarray(j*w*4,(j+1)*w*4),(h-1-j)*w*4);
          ctx.putImageData(image,0,0);
        }
        stamp=id;
      }finally{renderer.setRenderTarget(prior)}
    }
    return {paint,surface,canvas,invalidate(){stamp=''}};
  }
  return {monitor:display(),print:display(),stills:[display(true),display(true),display(true)]};
}

export function editingLoft(k,floors,rise,taps,materials){
  const {group,inGroup,box,post,mesh,ball,pearl,shade,beam,hoop,bow,bouquet}=k;
  const {monitor,print,stills}=projector(k,materials);
  let desk,poster,placeholder,blank,head;
  const cards=[],y=rise*2;
  inGroup(floors[3],()=>desk=group(20.05,y,-.7));
  inGroup(floors[0],()=>poster=group(-17.35,-rise,6.07));
  inGroup(desk,()=>{
    shade(0,0,0,6.19,2.95);
    box(0,.982,0,5.16,.161,1.49,oak);
    box(0,.984,.737,5.16,.057,.051,brass);
    for(const s of [-1,1]){
      for(const t of [-1,1])post(s*2.31,.504,t*.56,.087,1,brass);
      box(s*2.09,1.61,-.213,.621,1.11,.68,slate);
      for(const h of [1.409,1.883]){
        ball(s*2.09,h,.137,.193,.193,.068,dark);hoop(s*2.09,h,.192,.193,brass);
        pearl(s*2.09,h,.216,.067,mint);
      }
      k.light(s*2.09,2.64,-.22,.83);
    }
    box(0,2.236,-.44,3.371,2.016,.193,brass);
    box(0,2.236,-.334,3.284,1.93,.066,slate);
    mesh(new T.PlaneGeometry(3.12,1.755),monitor.surface,0,2.236,-.289);
    placeholder=group(0,2.236,-.259);
    inGroup(placeholder,()=>{bow(0,.214,0,.948,pink);plaque(k,0,-.351,0,1.48,'Studio','الاستوديو','#403452')});
    for(let i=0;i<3;i++){
      const c=group(0,1.093,.239);
      cards.push(c);
      inGroup(c,()=>{
        box(0,0,0,1,.056,.583,[pink,mint,lilac][i]);
        for(const edge of [-1,1])for(let j=-3;j<=3;j++)box(.126*j,.031,edge*.232,.076,.012,.057,slate);
        mesh(new T.PlaneGeometry(.69,.388),stills[i].surface,0,.032,0,-pi/2);
        for(let j=0;j<=i;j++)post(-.418,.039,(j-i/2)*.11,.037,.02,slate);
      });
      taps.add(c,'clip'+i,0,.05,0,.382);
    }
    box(0,1.094,.655,3.317,.045,.052,brass);
    head=group(-1.62,1.131,.655);
    inGroup(head,()=>{pearl(0,0,0,.081,velvet);beam(0,0,0,0,.128,0,.023,gold)});
  });
  inGroup(poster,()=>{
    box(0,2.291,0,6.22,4.582,.24,velvet);
    for(const s of [-1,1]){
      box(0,2.28+s*2.167,0,6.41,.163,.434,brass);
      box(s*3.02,2.31,0,.153,4.39,.43,brass);
      for(let j=0;j<5;j++)ball(s*(2.33+j*.114),2.291,.151,.098,2.141,.14,j%2?pink:velvet);
      for(let j=0;j<7;j++)pearl(s*2.142,1.22+j*.379,.243,.057,0xffefaf,'light');
    }
    box(0,2.228,.154,4.14,2.42,.084,brass);
    mesh(new T.PlaneGeometry(3.95,2.222),print.surface,0,2.228,.211);
    blank=group(0,2.228,.25);
    inGroup(blank,()=>{k.heart(0,0,0,.848,blush);bow(0,.258,.083,.54,velvet)});
    plaque(k,0,3.853,.23,2.48,'Lantern Theatre','مسرح الفوانيس');
    bow(0,.598,.264,.778,gold);
    taps.add(poster,'remove',0,2.23,.21,1.21);
  });
  function focus(camera,card,id){
    return id==='poster'?frameCamera(camera,card,[-17.35,2.38-rise,11.26],[-17.35,2.29-rise,6.29],6.78,4.85)
      :frameCamera(camera,card,[20.05,y+2.55,2.61],[20.05,y+2,-.7],5.59,3.15);
  }
  function spacing(camera){
    camera.updateMatrixWorld();
    const x=u=>desk.localToWorld(new T.Vector3(u,1.14,.239)).project(camera).x;
    return (x(1.138)-x(0))*innerWidth/2;
  }
  function update(renderer,s,take,p,v,dt,still){
    let finished=false;
    if(v?.playing){
      v.cursor+=dt*15;
      s.frame=Math.min(89,Math.floor(v.cursor));
      if(v.cursor>=90||still){v.playing=false;finished=true}
    }
    if(p.y>rise||v){
      cards.forEach((card,i)=>{
        const slot=s.clips.indexOf(i),moving=v?.drag?.id===i;
        card.position.set(((moving?v.drag.to:slot)-1)*1.138,moving?1.24:1.093,.239);
        if(v||p.x>15&&p.z<6){
          stills[i].paint(renderer,take,i*30+14);
          const b=v?.markers?.[slot],picture=stills[i].canvas;
          if(b&&picture.parentNode!==b)b.prepend(picture);
        }else stills[i].paint(renderer,null);
      });
      head.position.x=(s.frame/89-.5)*3.24;
      placeholder.visible=!take;
      monitor.paint(renderer,take,sceneFrame(s));
    }
    if(p.y< -1.25||p.floor===-1){
      blank.visible=!s.poster;
      print.paint(renderer,s.poster?.take,s.poster?.frame);
    }
    return finished;
  }
  return {update,focus,spacing,head,blank,monitor,print,cards,invalidate(){
    for(const panel of [monitor,print,...stills])panel.invalidate();
  }};
}
