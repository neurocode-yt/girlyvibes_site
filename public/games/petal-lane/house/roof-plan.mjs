import {clockGuards} from './clock-plan.mjs';
import {dialSpot} from './sundial-plan.mjs';
// The same runs build the model and block feet. The two four-metre openings
// in the south parapet align with level galleries, clear of the slate slopes.
export const roofRails=[
  [-24,17,-14.5,17],[-10.5,17,10.5,17],[14.5,17,24,17],
  [-14.5,17,-14.5,28.3],[14.5,17,14.5,26.2],
  [-10.5,17,-10.5,21.6],[10.5,17,10.5,21.6],
  [-10.5,21.6,10.5,21.6],[-8.9,26.2,14.5,26.2],
  [-8.9,26.2,-8.9,28.3],[-14.5,28.3,-8.9,28.3]
];
export function onRoof(x,z) {
  if(z<=17)return Math.abs(x)<=24&&z>=-17;
  if(z<21.6)return Math.abs(x)>=10.5&&Math.abs(x)<=14.5;
  if(z<=26.2)return Math.abs(x)<=14.5;
  return z<=28.3&&x>=-14.5&&x<=-8.9;
}
export const columns=[[-4.35,0],[4.35,0],[-3.08,3.08],[3.08,3.08],
  [-3.08,-3.08],[3.08,-3.08],[0,-4.35]];
export const scopeZ=-7.6;
export function guardRoof(block,y) {
  clockGuards(block,y);
  for(const [x,z,u,v] of roofRails){
    block((x+u)/2,(z+v)/2,Math.abs(u-x)+.19,Math.abs(v-z)+.19,y,1.31);
  }
  for(const side of [-1,1]){
    block(side*17.85,18,5.94,5.94,y,6.85);
    block(side*9.56,17.83,1.86,2.22,y,2.55);
    block(side*15.15,17.83,1.3,2.22,y,2.55);
    for(const x of [10.5,14.5])block(side*x,17.5,.56,.7,y,4.55);
    for(const z of [-9.2,5,14])block(side*8,z,1.11,1.11,y,1.72,false);
  }
  for(const [x,dz] of columns)block(x,scopeZ+dz,.56,.56,y,3.42);
  // Reserve the full slide of the seal drawer, including its handle.
  block(dialSpot[1],dialSpot[2],2.63,2.63,y,1.76);
  block(dialSpot[1],dialSpot[2]+1.61,1.03,.76,y,.87);
  block(-11.7,28.04,5.6,.78,y,1.32);
}
// Eight jewel buttons run along the stone edge, clear of the viewing strip.
export const tileX=i=>(i-3.5)*2.55;
export function tileAt(x,z){
  const i=Math.round(x/2.55+3.5);
  return i>=0&&i<8&&Math.abs(x-tileX(i))<.87&&Math.abs(z-22.25)<.56?i:-1;
}
export function roofActivity(x,z){
  if(x< -8.9&&z>24.7&&x>=-14.5)return 'lanterns';
  if(Math.abs(x)<10.57&&z>=21.6&&z<26.2)return 'bridge';
  return '';
}
