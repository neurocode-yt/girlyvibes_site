import {tables} from './placement.mjs';

export const flavors=['berry','apricot'];
export const restoreDish=value=>flavors.includes(value)?value:'pancakes';

// The board travels 84 cm. Its handle stops 1.37 m from the island centre.
// Keep a 36 cm radius around the player for the whole stroke.
export function canPull(p){
  const [f,x,z]=tables.kitchen;
  return p.floor===f&&!p.flight&&(Math.abs(p.x-x)>1.24||p.z-z>1.75||p.z<z);
}
export function newBatch(){
  return {stage:'pull',slide:0,fruit:null,oats:false,turns:0,angle:0,seconds:0,left:0,flight:0};
}
export function prepare(b,action){
  if(b.stage==='fruit'&&flavors.includes(action)){
    b.fruit=action;b.stage='oats';
  }else if(b.stage==='oats'&&action==='oats'){
    b.oats=true;b.stage='stir';
  }else if(b.stage==='stir'&&action==='stir'){
    if(++b.turns===3)b.stage='mix';
  }else if(b.stage==='timer'&&[3,5].includes(action)){
    b.seconds=b.left=action;b.stage='rest';
  }else if(b.stage==='ready'&&action==='serve'){
    b.stage='serve';
  }else return false;
  return true;
}
// Time is advanced by the house only while the board is in use. There is
// no deadline. Three taps queue three turns even on a slow renderer.
export function cook(b,dt,reduced){
  const stage=b.stage,seconds=Math.ceil(b.left);
  if(stage==='pull'){
    b.slide=reduced?1:Math.min(1,b.slide+dt*1.9);
    if(b.slide===1)b.stage='fruit';
  }
  if(stage==='stir'||stage==='mix'){
    b.angle=reduced?b.turns:Math.min(b.turns,b.angle+dt*1.8);
    if(b.angle===3)b.stage='timer';
  }
  if(stage==='rest'){
    b.left=Math.max(0,b.left-dt);
    if(b.left<1e-6){b.left=0;b.stage='ready'}
  }
  if(stage==='serve'){
    b.flight=reduced?1:Math.min(1,b.flight+dt*1.25);
    if(b.flight===1)b.stage='done';
  }
  return stage!==b.stage||Math.ceil(b.left)!==seconds;
}
