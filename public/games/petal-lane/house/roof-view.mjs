import {rise} from './layout.mjs';
import {clockSpot} from './clock-plan.mjs';
import {dialSpot} from './sundial-plan.mjs';
import {scopeZ} from './roof-plan.mjs';

// Shift the projection centre into the visible part of the viewport. The 3D
// scene stays full size when the sheet moves below it on a portrait screen.
export function roofCamera(camera,page,card,editor){
  const y=rise*3,b=card.getBoundingClientRect(),w=innerWidth,h=innerHeight;
  const below=b.width>w*.52;
  const width=below?w:Math.max(130,b.left),height=below?Math.max(100,b.top):h;
  let pos,target,span;
  if(page==='rose'){
    pos=[0,rise+2.35,-1.3];target=[0,rise+2.35,-6.33];span=61;
  }else if(page==='clock'){
    const [,x,z]=clockSpot;
    pos=[x,y+3.12,z+4.36];target=[x,y+2.94,z-.73];span=51;
  }else if(page==='model'){
    const [,x,z]=clockSpot;
    pos=[x,y+2.08,z+3.12];target=[x,y+1.889,z];span=57;
  }else if(page==='hallPreview'){
    pos=[.08,2.73,13.96];target=[0,3,-1];span=72;
  }else if(page==='sundial'){
    const [,x,z]=dialSpot;
    if(editor.dial.open){
      pos=[x+.28,y+1.61,z+2.51];target=[x,y+.695,z+1.43];span=54;
    }else{
      pos=[x,y+4.06,z+1.4];target=[x,y+1.08,z];span=51;
    }
  }else if(page==='bridge'){
    pos=[10.02,y+3.1,24.67];target=[3.4,y+.44,23.39];span=63;
  }else if(page==='glass'){
    pos=[6.6,y+1.84,23.58];target=[6.6,-.4,26];span=39;
  }else if(page==='lanterns'){
    pos=[-11.7,y+3.38,23.36];target=[-11.7,y+1.29,28.46];span=55;
  }else if(page==='bloom'){
    pos=[0,y+5.6,scopeZ+14.6];target=[0,y+5.12,scopeZ];span=42;
  }else if(page==='lightPath'){
    pos=[-12.22,4.68,36.49];target=[-12.22,-.925,33.77];span=53;
  }else if(page==='glow'||page==='lawn'){
    pos=[-12.22,.59,36.24];target=[-11.7,y+.97,28.47];span=22;
  }else if(page==='telescope'){
    pos=[8.66,y+5.52,.94];target=[0,y+3.27,scopeZ];span=52;
  }else if(page==='sight'){
    pos=[1.43,y+1.17,scopeZ+2.33];target=[-.56,y+2.57,scopeZ-.92];span=69;
  }else {
    pos=[0,y+2.33,scopeZ+.68];target=[0,y+6.6,-16.86];span=53;
  }
  camera.fov=2*Math.atan(Math.tan(span*Math.PI/360)*h/Math.min(width,height*1.21))*180/Math.PI;
  camera.setViewOffset(w,h,(w-width)/2,(h-height)/2,w,h);
  camera.position.set(...pos);camera.lookAt(...target);
}
